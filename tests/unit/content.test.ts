import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { ARCHIVE_REPOS, PROFILE } from '../../src/data/site';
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

  it('verifies site profile and 7 archive repositories', () => {
    expect(PROFILE.name).toBe('Dylan Heyes');
    expect(PROFILE.focusAreas).toHaveLength(4);
    expect(ARCHIVE_REPOS).toHaveLength(7);

    const domainCounts = ARCHIVE_REPOS.reduce<Record<string, number>>((acc, repo) => {
      acc[repo.domain] = (acc[repo.domain] ?? 0) + 1;
      return acc;
    }, {});
    expect(domainCounts).toEqual({
      Games: 3,
      Frameworks: 3,
      Libraries: 1,
    });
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
