import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

interface WorkflowStep {
  id?: string;
  name?: string;
  if?: string;
  uses?: string;
  run?: string;
  env?: Record<string, string>;
  with?: Record<string, string | number | boolean>;
}

interface WorkflowJob {
  name?: string;
  needs?: string | string[];
  'runs-on'?: string;
  if?: string;
  permissions?: Record<string, string>;
  environment?: string | { name: string; url?: string };
  steps: WorkflowStep[];
}

interface WorkflowDocument {
  name: string;
  on: {
    push?: { branches?: string[] };
    pull_request?: unknown;
    workflow_dispatch?: unknown;
  };
  permissions?: Record<string, string>;
  concurrency?: {
    group?: string;
    'cancel-in-progress'?: boolean | string;
  };
  jobs: Record<string, WorkflowJob>;
}

const ciWorkflowPath = resolve(process.cwd(), '.github/workflows/ci.yml');
const ciRaw = readFileSync(ciWorkflowPath, 'utf8');
const workflow = parse(ciRaw) as WorkflowDocument;

function requireJob(jobId: string): WorkflowJob {
  const job = workflow.jobs[jobId];
  expect(job, `Expected job "${jobId}" in ci.yml`).toBeDefined();
  if (!job) {
    throw new Error(`Missing job "${jobId}" in ci.yml`);
  }
  return job;
}

function requireStep(job: WorkflowJob, index: number, label: string): WorkflowStep {
  const step = job.steps[index];
  expect(step, `Expected step "${label}" at index ${index}`).toBeDefined();
  if (!step) {
    throw new Error(`Missing step "${label}" at index ${index}`);
  }
  return step;
}

function hasNeeds(job: WorkflowJob, target: string): boolean {
  if (typeof job.needs === 'string') return job.needs === target;
  if (Array.isArray(job.needs)) return job.needs.includes(target);
  return false;
}

function stepText(step: WorkflowStep): string {
  return JSON.stringify(step);
}

describe('.github/workflows/ci.yml invariants', () => {
  it('triggers on push to main, pull_request, and workflow_dispatch', () => {
    expect(workflow.on.push?.branches).toContain('main');
    expect(Object.prototype.hasOwnProperty.call(workflow.on, 'pull_request')).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(workflow.on, 'workflow_dispatch')).toBe(true);
  });

  it('uses least-privilege top-level permissions and PR-only concurrency cancellation', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' });

    const cancelExpr = workflow.concurrency?.['cancel-in-progress'];
    expect(typeof cancelExpr).toBe('string');
    expect(cancelExpr).toBe("${{ github.event_name == 'pull_request' }}");
    expect(cancelExpr).not.toBe(true);
  });

  it('keeps Verify site read-only, secret-free, builds/tests once, uploads site-dist on non-fork runs, and emits pre-cutover notice', () => {
    const verify = requireJob('verify');
    expect(verify.name).toBe('Verify site');
    expect(verify.permissions).toBeUndefined();

    const verifyJson = JSON.stringify(verify);
    expect(verifyJson).not.toContain('CLOUDFLARE_API_TOKEN');
    expect(verifyJson).not.toContain('CLOUDFLARE_ACCOUNT_ID');
    expect(verifyJson).not.toContain('secrets.');

    const runCommands = verify.steps.map((s) => s.run ?? '').join('\n');
    expect(runCommands).toContain('npm run check');
    expect(runCommands).toContain('npm run test:unit');
    expect(runCommands).toContain('npm run build');
    expect(runCommands).toContain('npm run test:e2e');

    const e2eIndex = verify.steps.findIndex((s) => s.run?.includes('npm run test:e2e'));
    const uploadIndex = verify.steps.findIndex((s) =>
      s.uses?.startsWith('actions/upload-artifact@v4'),
    );
    expect(e2eIndex).toBeGreaterThan(-1);
    expect(uploadIndex).toBeGreaterThan(e2eIndex);

    const uploadStep = requireStep(verify, uploadIndex, 'upload-artifact');
    expect(uploadStep.if).toContain("github.event_name != 'pull_request'");
    expect(uploadStep.if).toContain(
      'github.event.pull_request.head.repo.full_name == github.repository',
    );
    expect(uploadStep.with?.name).toBe('site-dist');
    expect(String(uploadStep.with?.path)).toMatch(/^dist\/?$/);
    expect(uploadStep.with?.['retention-days']).toBe(1);
    expect(uploadStep.with?.['if-no-files-found']).toBe('error');

    const noticeStep = verify.steps.find((s) =>
      s.if?.includes("vars.CLOUDFLARE_DEPLOY_ENABLED != 'true'"),
    );
    expect(noticeStep).toBeDefined();
    expect(noticeStep?.run).toContain('::notice');
    expect(noticeStep?.run).toContain('CLOUDFLARE_DEPLOY_ENABLED=true');
  });

  describe('shared deploy job invariants', () => {
    for (const [jobId, expectedName, expectedEnv] of [
      ['deploy-preview', 'Deploy preview', 'preview'],
      ['deploy-production', 'Deploy production', 'production'],
    ] as const) {
      it(`${jobId} depends on verify, gates on CLOUDFLARE_DEPLOY_ENABLED, downloads site-dist without rebuilding, checks secrets before Wrangler, and asserts pages-environment`, () => {
        const job = requireJob(jobId);
        expect(job.name).toBe(expectedName);
        expect(hasNeeds(job, 'verify')).toBe(true);
        expect(job.if).toContain("vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'");
        expect(job.if).not.toContain('secrets.');

        const jobJson = JSON.stringify(job);
        expect(jobJson).not.toContain('npm run build');
        expect(jobJson).not.toContain('astro build');
        expect(jobJson).not.toContain('actions/checkout');

        const downloadIndex = job.steps.findIndex((s) =>
          s.uses?.startsWith('actions/download-artifact@v4'),
        );
        expect(downloadIndex).toBeGreaterThan(-1);
        const downloadStep = requireStep(job, downloadIndex, 'download-artifact');
        expect(downloadStep.with?.name).toBe('site-dist');
        expect(String(downloadStep.with?.path)).toMatch(/^dist\/?$/);

        const wranglerIndex = job.steps.findIndex((s) =>
          s.uses?.startsWith('cloudflare/wrangler-action@v4'),
        );
        expect(wranglerIndex).toBeGreaterThan(downloadIndex);

        const secretCheckIndex = job.steps.findIndex((s) => {
          const text = stepText(s);
          return (
            !s.uses &&
            text.includes('secrets.CLOUDFLARE_API_TOKEN') &&
            text.includes('secrets.CLOUDFLARE_ACCOUNT_ID') &&
            text.includes('exit 1')
          );
        });
        expect(secretCheckIndex).toBeGreaterThan(-1);
        expect(secretCheckIndex).toBeLessThan(wranglerIndex);

        const wranglerStep = requireStep(job, wranglerIndex, 'wrangler-action');
        expect(wranglerStep.id).toBe('pages');
        expect(wranglerStep.with?.apiToken).toBe('${{ secrets.CLOUDFLARE_API_TOKEN }}');
        expect(wranglerStep.with?.accountId).toBe('${{ secrets.CLOUDFLARE_ACCOUNT_ID }}');
        const command = String(wranglerStep.with?.command ?? '');
        expect(command).toContain('pages deploy dist');
        expect(command).toContain(
          "--project-name=${{ vars.CLOUDFLARE_PAGES_PROJECT || 'octadecimal-website' }}",
        );
        expect(command).toContain('--commit-dirty=false');

        const envAssertIndex = job.steps.findIndex((s) => {
          const text = stepText(s);
          return (
            text.includes('steps.pages.outputs.pages-environment') &&
            text.includes(expectedEnv) &&
            text.includes('exit 1')
          );
        });
        expect(envAssertIndex).toBeGreaterThan(wranglerIndex);
      });
    }
  });

  it('deploy-preview enforces same-repo fork guard, uses pr-<number> branch, never deploys --branch=main, and publishes preview environment + sticky comment', () => {
    const job = requireJob('deploy-preview');
    expect(job.if).toContain("github.event_name == 'pull_request'");
    expect(job.if).toContain('github.event.pull_request.head.repo.full_name == github.repository');
    expect(job.permissions).toEqual({
      contents: 'read',
      deployments: 'write',
      'pull-requests': 'write',
    });
    expect(job.environment).toEqual({
      name: 'preview',
      url: '${{ steps.pages.outputs.deployment-url }}',
    });

    const wranglerStep = job.steps.find((s) =>
      s.uses?.startsWith('cloudflare/wrangler-action@v4'),
    );
    expect(wranglerStep).toBeDefined();
    const command = String(wranglerStep?.with?.command ?? '');
    expect(command).toContain('--branch=pr-${{ github.event.pull_request.number }}');
    expect(command).toContain('--commit-hash=${{ github.event.pull_request.head.sha }}');
    expect(command).not.toContain('--branch=main');

    const commentStep = job.steps.find((s) =>
      stepText(s).includes('<!-- cloudflare-pages-preview -->'),
    );
    expect(commentStep).toBeDefined();
    if (commentStep) {
      const commentText = stepText(commentStep);
      expect(commentText).toContain('steps.pages.outputs.deployment-url');
      expect(commentText).toContain('steps.pages.outputs.pages-deployment-alias-url');
    }
  });

  it('deploy-production enforces refs/heads/main, verifies live main HEAD freshness before deploying, deploys --branch=main, and targets production environment', () => {
    const job = requireJob('deploy-production');
    expect(job.if).toContain("github.event_name == 'push'");
    expect(job.if).toContain("github.ref == 'refs/heads/main'");
    expect(job.if).toContain("github.event_name == 'workflow_dispatch'");
    expect(job.permissions).toEqual({
      contents: 'read',
      deployments: 'write',
    });
    expect(job.environment).toEqual({
      name: 'production',
      url: 'https://octadecimal.com',
    });

    const wranglerIndex = job.steps.findIndex((s) =>
      s.uses?.startsWith('cloudflare/wrangler-action@v4'),
    );
    expect(wranglerIndex).toBeGreaterThan(-1);

    const branchGuardIndex = job.steps.findIndex((s) => {
      const text = stepText(s);
      return (
        text.includes('github.ref') &&
        text.includes('refs/heads/main') &&
        text.includes('exit 1')
      );
    });
    expect(branchGuardIndex).toBeGreaterThan(-1);
    expect(branchGuardIndex).toBeLessThan(wranglerIndex);

    const freshnessGuardIndex = job.steps.findIndex((s) => {
      const text = stepText(s);
      return (
        text.includes('github.sha') &&
        text.includes('heads/main') &&
        text.includes('GITHUB_TOKEN')
      );
    });
    expect(freshnessGuardIndex).toBeGreaterThan(-1);
    expect(freshnessGuardIndex).toBeLessThan(wranglerIndex);

    const wranglerStep = requireStep(job, wranglerIndex, 'wrangler-action');
    const command = String(wranglerStep.with?.command ?? '');
    expect(command).toContain('--branch=main');
    expect(command).toContain('--commit-hash=${{ github.sha }}');
  });
});
