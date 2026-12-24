import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { inFullIndexOrder, projectNeighbors, projectStats, publicSite, selectedProjects, statusKind } from '../../src/lib/projects';
import { selectNowBuilding } from '../../src/components/home/now-building';
import { matchesQuery, searchText } from '../../src/lib/search';
import { PROFILE } from '../../src/data/site';
import { projectFrontmatterSchema } from '../../src/lib/project-schema';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const PROJECTS_DIR = path.join(ROOT, 'src/content/projects');
const ASSETS_DIR = path.join(ROOT, 'src/assets/projects');

function extractFrontmatter(markdown: string, filePath: string): unknown {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match?.[1]) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }
  return parseYaml(match[1]);
}

function listFilesRecursive(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe('project content & site data invariants', () => {
  const mdFiles = fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const parsedProjects = mdFiles.map((file) => {
    const filePath = path.join(PROJECTS_DIR, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const slug = file.replace(/\.md$/, '');
    const frontmatter = extractFrontmatter(raw, filePath);
    const data = projectFrontmatterSchema.parse(frontmatter);
    return { slug, filePath, data };
  });

  it.each(['why', 'work', 'now'])('requires meaningful story text for %s', (field) => {
    const project = parsedProjects[0]!.data;
    for (const value of [undefined, '', ' \n\t ']) {
      const result = projectFrontmatterSchema.safeParse({
        ...project,
        story: { ...project.story, [field]: value },
      });
      expect(result.success).toBe(false);
    }
  });

  it('trims and requires a complete story for every dossier', () => {
    const project = parsedProjects[0]!.data;
    expect(projectFrontmatterSchema.safeParse({ ...project, story: undefined }).success).toBe(false);
    const withPadding = { ...project.story, now: `  ${project.story.now}\n` };
    expect(projectFrontmatterSchema.parse({ ...project, story: withPadding }).story).toEqual(project.story);

    for (const { slug, data } of parsedProjects) {
      for (const field of Object.values(data.story)) {
        expect(field, slug).toMatch(/\S/);
        expect(field, slug).not.toMatch(/—|\b(?:TBD|TODO)\b/);
      }
    }
  });

  it('rejects a known domain slug assigned to a different category', () => {
    const project = parsedProjects.find(({ slug }) => slug === 'mesh')!.data;
    const result = projectFrontmatterSchema.safeParse({ ...project, categorySlug: 'craft' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path)).toEqual([['categorySlug']]);
    }
  });

  it('uses the selected cycle and the unfiltered chronological neighbors with wraps', () => {
    const neighbors = projectNeighbors(parsedProjects);
    const bySlug = (slug: string) => parsedProjects.find(project => project.slug === slug)!;
    expect(selectedProjects(parsedProjects).map(({ slug }) => slug)).toEqual([
      'upshot', 'folkstead', 'emotiona', 'scenaria', 'medspread', 'virtue-crew', 'mle', 'ww-daybed',
    ]);
    expect(inFullIndexOrder(parsedProjects).slice(7, 14).map(({ slug }) => slug)).toEqual([
      'ww-daybed', 'mesh', 'quietly', 'bloom', 'tapjob', 'spacer', 'storm',
    ]);
    const expected = {
      upshot: ['ww-daybed', 'folkstead'],
      folkstead: ['upshot', 'emotiona'],
      emotiona: ['folkstead', 'scenaria'],
      'ww-daybed': ['mle', 'upshot'],
      mesh: ['ww-daybed', 'quietly'],
      breeze: ['tilebreeze', 'upshot'],
      bloom: ['quietly', 'tapjob'],
      tapjob: ['bloom', 'spacer'],
    };
    for (const [slug, pair] of Object.entries(expected)) {
      const { prev, next } = neighbors.get(bySlug(slug))!;
      expect([prev.slug, next.slug]).toEqual(pair);
    }
  });

  it('keeps technical search terms when shortening Home taglines', () => {
    const queries = {
      'mle': ['LLM', 'shadow', 'diffing', 'deterministic'],
      'mesh': ['coding-agent', 'WebSocket'],
      'slotr': ['DSL', 'compiler', 'slotrc', 'CLI', 'IDE'],
      'alchemical': ['AS3'],
      'breeze': ['AS3', 'sprite', 'GUI', 'tilesheet'],
      'tilebreeze': ['tilesheet', 'sprite'],
      'bloom-unity': ['Unity', 'procedural'],
      'storm': ['geometry'],
      'neuralsense': ['AS3'],
      'nodebend': ['AS3', 'DOM'],
      'curvebend': ['parametric'],
      'longlost-unity': ['TileRuleSet'],
      'octane-core': ['Pixi'],
    };
    for (const [slug, terms] of Object.entries(queries)) {
      const project = parsedProjects.find(project => project.slug === slug)!;
      for (const term of terms) {
        expect.soft(matchesQuery(searchText(slug, project.data), term), `${slug}: ${term}`).toBe(true);
      }
    }
  });

  it('validates all 32 project markdown files against projectFrontmatterSchema', () => {
    expect(parsedProjects).toHaveLength(32);

    const indices = parsedProjects.map((p) => p.data.index).sort();
    expect(indices).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
      '09',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
    ]);
  });

  it('classifies status and validates destinations before rendering links', () => {
    expect(statusKind('active archive')).toBe('live');
    expect(statusKind('now archived')).toBe('arch');
    expect(statusKind('v4 model')).toBe('wip');
    expect(publicSite('https://www.example.org/path')?.label).toBe('example.org');
    for (const raw of [
      'http://127.1',
      'https://[::1]',
      'https://0x7f000001',
      'http://example.org@127.0.0.1',
      'javascript:alert(1)',
      'ftp://example.org',
      'https:example.org',
      '//example.org',
      'invalid',
    ]) {
      expect(publicSite(raw)).toBeUndefined();
    }
    const quietly = parsedProjects.find(({ slug }) => slug === 'quietly')!.data;
    expect(quietly.liveUrl).toBeUndefined();
    for (const field of ['githubUrl', 'archiveUrl', 'demoUrl']) {
      expect(
        projectFrontmatterSchema.safeParse({ ...quietly, [field]: 'javascript:alert(1)' }).success,
      ).toBe(false);
    }
  });

  it('enforces exact screenshot counts and verifies every media asset exists on disk', () => {
    for (const project of parsedProjects) {
      if (project.slug === 'emotiona') {
        expect(project.data.media.map(({ label }) => label)).toEqual([
          'playtest.png',
          'optimizer.png',
          'reels.png',
          'payout-distribution.png',
        ]);
      } else if (project.slug === 'upshot') {
        expect(project.data.media.map(({ label }) => label)).toEqual([
          'workflow.png',
          'timeline.png',
          'companion.png',
          'questions.png',
          'plans.png',
          'chat.png',
        ]);
      } else if (project.slug === 'medspread') {
        expect(project.data.media.map(({ label }) => label)).toEqual([
          'my-day.png',
          'dashboard.png',
          'medication-rounds.png',
          'timeline.png',
          'requests.png',
        ]);
      } else if (project.slug === 'tapjob') {
        expect(project.data.media.length).toBe(5);
      } else {
        expect(project.data.media.length, `${project.slug} must have 3 screenshots`).toBe(3);
      }
    }

    const referencedFiles = new Set<string>();
    for (const project of parsedProjects) {
      for (const item of project.data.media) {
        const resolved = path.resolve(path.dirname(project.filePath), item.src);
        expect(fs.existsSync(resolved), `Missing asset: ${resolved}`).toBe(true);
        const stat = fs.statSync(resolved);
        expect(stat.size).toBeGreaterThan(0);
        referencedFiles.add(path.basename(resolved));
      }
    }

    const onDiskPngs = fs
      .readdirSync(ASSETS_DIR)
      .filter((f) => f.endsWith('.png'))
      .sort();
    expect(onDiskPngs).toHaveLength(parsedProjects.reduce((total, { data }) => total + data.media.length, 0));
    expect([...referencedFiles].sort()).toEqual(onDiskPngs);
  });

  it('allows a design dossier to omit implementation language shares and use design focus chips', () => {
    const example = parsedProjects[0]!.data;
    const design = {
      ...example,
      status: 'in design',
      languages: [],
      stack: [],
      designFocus: ['Art direction'],
    };
    expect(projectFrontmatterSchema.safeParse(design).success).toBe(true);
    expect(projectFrontmatterSchema.safeParse({ ...design, status: 'active' }).success).toBe(false);
    expect(projectFrontmatterSchema.safeParse({ ...design, designFocus: [] }).success).toBe(false);
    expect(projectFrontmatterSchema.safeParse({
      ...design,
      languages: [{ name: 'TypeScript', percent: 50, color: '#3178c6' }],
    }).success).toBe(false);
  });

  it('verifies every populated project language breakdown sums to 100%', () => {
    for (const project of parsedProjects) {
      if (project.data.status === 'in design' && project.data.languages.length === 0) continue;
      const total = project.data.languages.reduce((acc, lang) => acc + lang.percent, 0);
      expect(total, `${project.slug} languages should sum to 100`).toBe(100);
    }
  });

  it('publishes Scenaria as a design dossier with three centered studies', () => {
    const scenaria = parsedProjects.find(({ slug }) => slug === 'scenaria')?.data;
    expect(scenaria).toMatchObject({
      index: '04',
      name: 'Scenaria',
      year: '2026',
      categorySlug: 'games-math',
      status: 'in design',
      primaryLanguage: 'Design',
      languages: [],
      repo: 'octadecimal/scenerra',
      githubUrl: 'https://github.com/octadecimal/scenerra',
    });
    expect(scenaria?.liveUrl).toBeUndefined();
    expect(scenaria?.media.map(({ label, src, objectPosition }) =>
      [label, path.basename(src), objectPosition],
    )).toEqual([
      ['scene.png', 'scenaria-scene.png', '50% 50%'],
      ['direction.png', 'scenaria-direction.png', '50% 50%'],
      ['assets.png', 'scenaria-assets.png', '50% 50%'],
    ]);
  });

  it('publishes Tapjob as an invite-only 2026 platform with a live link', () => {
    const tapjob = parsedProjects.find(({ slug }) => slug === 'tapjob')?.data;
    expect(tapjob).toMatchObject({
      index: '32',
      name: 'Tapjob',
      year: '2026',
      categorySlug: 'platforms',
      status: 'in trial',
      primaryLanguage: 'TypeScript',
      defaultBranch: 'master',
      githubUrl: 'https://github.com/octadecimal/tapjob',
    });
    expect(tapjob?.liveUrl).toBe('https://tapjob.app');
    expect(tapjob?.license).toBeUndefined();
    for (const line of [tapjob?.tagline, tapjob?.homeTagline]) {
      expect(line).toMatch(/AI/);
      expect(line).toMatch(/résumé/);
    }
    const summary = tapjob?.summary.toLowerCase() ?? '';
    const flow = ['résumé', 'find', 'autofill', 'send', 'permission'].map(fact => summary.indexOf(fact));
    expect(flow).not.toContain(-1);
    expect(flow).toEqual([...flow].sort((a, b) => a - b));
    for (const fact of ['invite-only', 'sample', 'simulat']) expect(summary).toContain(fact);
    expect(tapjob?.media.map(({ label, src }) => [label, path.basename(src)])).toEqual([
      ['openings.png', 'tapjob-openings.png'],
      ['resume.png', 'tapjob-resume.png'],
      ['review.png', 'tapjob-review.png'],
      ['apply.png', 'tapjob-apply.png'],
      ['applications.png', 'tapjob-applications.png'],
    ]);
  });

  it('orders the selected eight and Homespace, with validated collection facts', () => {
    const ordered = [...parsedProjects].sort((a, b) => a.data.index.localeCompare(b.data.index));
    expect(ordered.slice(0, 9).map(({ slug }) => slug)).toEqual([
      'upshot',
      'folkstead',
      'emotiona',
      'scenaria',
      'medspread',
      'virtue-crew',
      'mle',
      'ww-daybed',
      'homespace',
    ]);
    expect(ordered[7]?.data.status).toBe('v4 model');
    expect(ordered.at(-1)?.slug).toBe('tapjob');
    expect(projectStats(ordered)).toEqual({ count: 32, firstYear: 2009, lastYear: 2026, languages: 6 });
  });

  it('verifies site profile and strict exclusions across site data', () => {
    expect(PROFILE.name).toBe('Dylan Heyes');
    expect(PROFILE.focusAreas).toHaveLength(4);
    expect(PROFILE.homeBio).toContain('programming for fun since 1998 and professionally for 18 years, 16 of them');
    expect(PROFILE.extendedBio).toHaveLength(3);
    expect(PROFILE.extendedBio[1]).toContain('replaced the legacy stack across four studios');
    expect(JSON.stringify(PROFILE)).not.toMatch(/shared runtimes?|—/i);
    expect(JSON.stringify(PROFILE)).not.toContain('120M');

    // Strict exclusion list must never appear in featured dossiers
    const excluded = new Set([
      'slotkit',
      'slotkit-ref',
      'autoidlemmo',
      'idleidle',
      'gnosis',
      'combust.app',
      'carderes',
      'resume',
      'website',
      'job-hunter',
      'autoswitch',
      'mahitest',
    ]);
    for (const project of parsedProjects) {
      const repoName = project.data.repo.split('/')[1]?.toLowerCase() ?? '';
      expect(excluded.has(repoName), `Excluded repo in dossiers: ${repoName}`).toBe(false);
      expect(excluded.has(project.slug.toLowerCase())).toBe(false);
    }
    // Ensure no excluded repository URLs appear anywhere in src/data/site.ts
    const siteSource = fs.readFileSync(path.join(ROOT, 'src/data/site.ts'), 'utf8').toLowerCase();
    for (const name of excluded) {
      if (name === 'website') continue; // SOURCE_REPO_URL links to octadecimal/website in footer
      expect(
        siteSource.includes(`octadecimal/${name}`),
        `Excluded repo octadecimal/${name} found in src/data/site.ts`,
      ).toBe(false);
    }
  });

  it('contains zero raw.githubusercontent.com references anywhere under src/', () => {
    const srcFiles = listFilesRecursive(path.join(ROOT, 'src'));
    const offenders: string[] = [];
    for (const file of srcFiles) {
      if (file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.webp')) {
        continue;
      }
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('raw.githubusercontent.com')) {
        offenders.push(path.relative(ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it('includes a committed default OG image at public/og-default.png', () => {
    const ogPath = path.join(ROOT, 'public/og-default.png');
    expect(fs.existsSync(ogPath)).toBe(true);
    expect(fs.statSync(ogPath).size).toBeGreaterThan(0);
  });
});


describe('Now building selection', () => {
  const picks = ['emotiona', 'upshot', 'folkstead', 'medspread', 'virtue-crew'];
  const projects = [
    { id: 'scenaria', data: { status: 'in design' } },
    ...picks.map((id, i) => ({
      id,
      data: { status: ['active', 'active · v3', 'pre-release', 'active', 'active'][i]! },
    })).reverse(),
  ];

  it('returns five eligible projects in editorial order', () => {
    expect(selectNowBuilding(projects, picks).map(({ id }) => id)).toEqual(picks);
  });

  it.each([
    ['missing', [...picks.slice(0, 4), 'missing'], /missing.*missing/i],
    ['duplicate', [...picks.slice(0, 4), 'emotiona'], /duplicate.*emotiona/i],
    ['ineligible', [...picks.slice(0, 4), 'scenaria'], /ineligible.*scenaria/i],
    ['incomplete', picks.slice(0, 4), /five/i],
  ] as const)('rejects a %s selection', (_name, slugs, error) => {
    expect(() => selectNowBuilding(projects, slugs)).toThrow(error);
  });
});
