import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { CATALOG_REPOS, PROFILE } from '../../src/data/site';
import { DEFAULT_COMMAND_PROJECTS } from '../../src/lib/commands';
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

  it('validates all 30 project markdown files against projectFrontmatterSchema', () => {
    expect(parsedProjects).toHaveLength(30);

    const indices = parsedProjects.map((p) => p.data.index).sort();
    expect(indices).toEqual([
      '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11',
      '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22',
      '23', '24', '25', '26', '27', '28', '29', '30',
    ]);
  });

  it('enforces exact screenshot counts and verifies every media asset exists on disk', () => {
    for (const project of parsedProjects) {
      expect(project.data.media.length, `${project.slug} must have 3 screenshots`).toBe(3);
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
    expect(onDiskPngs).toHaveLength(90);
    expect([...referencedFiles].sort()).toEqual(onDiskPngs);
  });

  it('verifies every project language breakdown sums to 100%', () => {
    for (const project of parsedProjects) {
      const total = project.data.languages.reduce((acc, lang) => acc + lang.percent, 0);
      expect(total, `${project.slug} languages should sum to 100`).toBe(100);
    }
  });

  it('keeps DEFAULT_COMMAND_PROJECTS aligned with all 30 markdown dossiers', () => {
    const ordered = [...parsedProjects]
      .sort((a, b) => a.data.index.localeCompare(b.data.index))
      .map((p) => ({
        id: p.slug,
        name: p.data.name,
        githubUrl: p.data.githubUrl,
      }));
    expect(DEFAULT_COMMAND_PROJECTS).toEqual(ordered);
  });

  it('verifies site profile and strict exclusions across site data', () => {
    expect(PROFILE.name).toBe('Dylan Heyes');
    expect(PROFILE.focusAreas).toHaveLength(4);
    expect(CATALOG_REPOS).toHaveLength(0);

    // Strict exclusion list must never appear in featured dossiers or CATALOG_REPOS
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
    for (const repo of CATALOG_REPOS) {
      const repoName = repo.repo.split('/')[1]?.toLowerCase() ?? '';
      expect(excluded.has(repoName), `Excluded repo in catalog: ${repoName}`).toBe(false);
      expect(excluded.has(repo.name.toLowerCase())).toBe(false);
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
