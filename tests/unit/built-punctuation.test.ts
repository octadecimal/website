import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { auditBuiltPunctuation } from '../support/built-punctuation';

let fixture: string;

beforeEach(() => {
  fixture = mkdtempSync(join(tmpdir(), 'built-punctuation-'));
});

afterEach(() => {
  rmSync(fixture, { recursive: true, force: true });
});

test('fails if the output directory is missing', () => {
  expect(auditBuiltPunctuation(join(fixture, 'dist'), ['index.html'])).toEqual([
    'Build output directory is missing',
  ]);
});

test('reports missing pages even when other HTML exists', () => {
  writeFileSync(join(fixture, 'index.html'), '<title>Home</title>');
  expect(auditBuiltPunctuation(fixture, ['index.html', 'about/index.html', '404.html'])).toEqual([
    'Missing page: about/index.html',
    'Missing page: 404.html',
  ]);
});

test.each(['\u2014', '&mdash;', '&#8212;', '&#x2014;', '&#X002014', '&#0008212', '&#151;', '&#x97;'])(
  'finds %s in nested HTML attributes and 404 text',
  (dash) => {
    mkdirSync(join(fixture, 'projects', 'extra'), { recursive: true });
    writeFileSync(
      join(fixture, 'projects', 'extra', 'index.html'),
      `<meta name="description" content="First ${dash} second">`,
    );
    writeFileSync(join(fixture, '404.html'), `<h1>Missing ${dash} try again</h1>`);
    expect(auditBuiltPunctuation(fixture, ['404.html'])).toEqual([
      'Em dash: 404.html',
      'Em dash: projects/extra/index.html',
    ]);
  },
);

test('accepts clean HTML and leaves asset bundles out of the audit', () => {
  writeFileSync(join(fixture, 'index.html'), '<p>2020 &ndash; 2024, &#82120; &#x20140;</p>');
  writeFileSync(join(fixture, 'bundle.js'), '/* \u2014 */');
  expect(auditBuiltPunctuation(fixture, ['index.html'])).toEqual([]);
});
