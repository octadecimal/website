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

  it('validates all 8 project markdown files against projectFrontmatterSchema', () => {
    expect(parsedProjects).toHaveLength(8);

    const slugs = parsedProjects.map((p) => p.slug).sort();
    expect(slugs).toEqual([
      'bloom',
      'emotiona',
      'folkstead',
      'homespace',
      'medspread',
      'mle',
      'upshot',
      'ww-daybed',
    ]);

    const indices = parsedProjects.map((p) => p.data.index).sort();
    expect(indices).toEqual(['01', '02', '03', '04', '05', '06', '07', '08']);
  });

  it('enforces exact screenshot counts and verifies every media asset exists on disk', () => {
    const countsBySlug = Object.fromEntries(
      parsedProjects.map((p) => [p.slug, p.data.media.length]),
    );
    expect(countsBySlug).toEqual({
      folkstead: 3,
      upshot: 3,
      emotiona: 3,
      bloom: 0,
      medspread: 0,
      homespace: 0,
      mle: 0,
      'ww-daybed': 2,
    });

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
    expect(onDiskPngs).toHaveLength(11);
    expect([...referencedFiles].sort()).toEqual(onDiskPngs);
  });

  it('verifies every project language breakdown sums to 100%', () => {
    for (const project of parsedProjects) {
      const total = project.data.languages.reduce((acc, lang) => acc + lang.percent, 0);
      expect(total, `${project.slug} languages should sum to 100`).toBe(100);
    }
  });

  it('keeps DEFAULT_COMMAND_PROJECTS aligned with the 8 markdown dossiers', () => {
    const ordered = [...parsedProjects]
      .sort((a, b) => a.data.index.localeCompare(b.data.index))
      .map((p) => ({
        id: p.slug,
        name: p.data.name,
        githubUrl: p.data.githubUrl,
      }));
    expect(DEFAULT_COMMAND_PROJECTS).toEqual(ordered);
  });

  it('verifies site profile, 14 global catalog repositories, and strict exclusions across site data', () => {
    expect(PROFILE.name).toBe('Dylan Heyes');
    expect(PROFILE.focusAreas).toHaveLength(4);
    expect(CATALOG_REPOS).toHaveLength(14);

    const catalogDomainCounts = CATALOG_REPOS.reduce<Record<string, number>>((acc, repo) => {
      acc[repo.domainSlug] = (acc[repo.domainSlug] ?? 0) + 1;
      return acc;
    }, {});
    expect(catalogDomainCounts).toEqual({
      platforms: 2,
      devtools: 2,
      'games-math': 6,
      frameworks: 4,
    });

    // Verify authentic years (2026 -> 2013) in non-increasing order and valid GitHub URLs
    const years = CATALOG_REPOS.map((repo) => Number(repo.year));
    expect(years[0]).toBe(2026);
    expect(years[years.length - 1]).toBe(2013);
    for (let i = 0; i < years.length; i++) {
      expect(years[i]).toBeGreaterThanOrEqual(2013);
      expect(years[i]).toBeLessThanOrEqual(2026);
      if (i > 0) {
        expect(years[i]!).toBeLessThanOrEqual(years[i - 1]!);
      }
    }
    for (const repo of CATALOG_REPOS) {
      expect(repo.githubUrl).toBe(`https://github.com/${repo.repo}`);
    }

    // Zero overlap between featured dossiers and catalog tail
    const featuredRepos = new Set(parsedProjects.map((p) => p.data.repo.toLowerCase()));
    for (const repo of CATALOG_REPOS) {
      expect(featuredRepos.has(repo.repo.toLowerCase())).toBe(false);
    }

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
