import { readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { auditBuiltPunctuation } from '../support/built-punctuation';

test('all built HTML pages are present and free of em dashes', () => {
  // The Astro content loader generates one project route per Markdown dossier.
  const projects = readdirSync('src/content/projects', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map(({ name }) => `projects/${name.slice(0, -3)}/index.html`)
    .sort();
  const expectedPages = ['index.html', 'about/index.html', '404.html', ...projects];
  const issues = auditBuiltPunctuation('dist', expectedPages);
  expect(issues, issues.join('\n')).toEqual([]);
});
