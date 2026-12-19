import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const HEADERS_PATH = path.join(ROOT, 'public/_headers');

interface HeaderEntry {
  name: string;
  value: string;
  line: number;
}

interface HeaderRule {
  pattern: string;
  line: number;
  headers: HeaderEntry[];
}

function parseCloudflareHeaders(raw: string): HeaderRule[] {
  const lines = raw.split(/\r?\n/);
  const rules: HeaderRule[] = [];
  let current: HeaderRule | null = null;

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const line = lines[i]!;
    expect(
      line.length,
      `Line ${lineNumber} exceeds Cloudflare Pages 2000-character limit`,
    ).toBeLessThanOrEqual(2000);

    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) {
      continue;
    }

    if (/^\s/.test(line)) {
      if (!current) {
        throw new Error(`Orphaned header line ${lineNumber} before any rule pattern: "${line}"`);
      }
      const match = line.match(/^\s+([!#$%&'*+\-.^_`|~0-9A-Za-z]+)\s*:\s*(.+?)\s*$/);
      if (!match?.[1] || !match[2]) {
        throw new Error(`Malformed header entry on line ${lineNumber}: "${line}"`);
      }
      current.headers.push({
        name: match[1],
        value: match[2],
        line: lineNumber,
      });
      continue;
    }

    if (/\s/.test(trimmed)) {
      throw new Error(`Malformed rule pattern with whitespace on line ${lineNumber}: "${trimmed}"`);
    }
    if (!trimmed.startsWith('/') && !/^https?:\/\//.test(trimmed)) {
      throw new Error(`Rule pattern on line ${lineNumber} must start with /, http://, or https://: "${trimmed}"`);
    }

    current = {
      pattern: trimmed,
      line: lineNumber,
      headers: [],
    };
    rules.push(current);
  }

  for (const rule of rules) {
    expect(
      rule.headers.length,
      `Rule "${rule.pattern}" (line ${rule.line}) must declare at least one header`,
    ).toBeGreaterThan(0);
  }

  return rules;
}

function patternToRegex(pattern: string): RegExp {
  const isFullUrl = /^https?:\/\//.test(pattern);
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:([A-Za-z0-9_]+)/g, '([^/]+)')
    .replace(/\*/g, '.*');
  return isFullUrl ? new RegExp(`^${escaped}$`) : new RegExp(`^${escaped}$`);
}

function matchesCloudflarePattern(pattern: string, targetUrl: string): boolean {
  const url = new URL(targetUrl);
  if (/^https?:\/\//.test(pattern)) {
    return patternToRegex(pattern).test(url.href);
  }
  return patternToRegex(pattern).test(url.pathname);
}

describe('public/_headers Cloudflare Pages rules', () => {
  const raw = fs.readFileSync(HEADERS_PATH, 'utf8');
  const rules = parseCloudflareHeaders(raw);

  it('respects Cloudflare Pages structural limits (<= 100 rules, <= 2000 chars/line, unique patterns)', () => {
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.length).toBeLessThanOrEqual(100);

    const patterns = rules.map((r) => r.pattern);
    expect(new Set(patterns).size).toBe(patterns.length);
  });

  it('configures immutable caching for /_astro/* assets', () => {
    const astroRule = rules.find((r) => r.pattern === '/_astro/*');
    expect(astroRule).toBeDefined();
    expect(astroRule!.headers).toContainEqual(
      expect.objectContaining({
        name: 'Cache-Control',
        value: 'public, max-age=31536000, immutable',
      }),
    );
  });

  it('configures baseline security headers on /* without emitting Content-Security-Policy', () => {
    const globalRule = rules.find((r) => r.pattern === '/*');
    expect(globalRule).toBeDefined();

    const headerMap = new Map(
      globalRule!.headers.map((h) => [h.name.toLowerCase(), h.value]),
    );
    expect(headerMap.get('x-content-type-options')).toBe('nosniff');
    expect(headerMap.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(headerMap.get('x-frame-options')).toBe('DENY');
    expect(headerMap.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');

    for (const rule of rules) {
      for (const header of rule.headers) {
        const lower = header.name.toLowerCase();
        expect(lower).not.toBe('content-security-policy');
        expect(lower).not.toBe('content-security-policy-report-only');
      }
    }
  });

  it('applies X-Robots-Tag: noindex to .pages.dev without matching octadecimal.com', () => {
    const pagesRule = rules.find((r) => r.pattern === 'https://:project.pages.dev/*');
    expect(pagesRule).toBeDefined();
    expect(pagesRule!.headers).toContainEqual(
      expect.objectContaining({
        name: 'X-Robots-Tag',
        value: 'noindex',
      }),
    );

    const noindexForUrl = (url: string) =>
      rules
        .filter((rule) => matchesCloudflarePattern(rule.pattern, url))
        .flatMap((rule) => rule.headers)
        .filter(
          (h) =>
            h.name.toLowerCase() === 'x-robots-tag' &&
            h.value.toLowerCase().includes('noindex'),
        );

    expect(noindexForUrl('https://octadecimal-website.pages.dev/')).toHaveLength(1);
    expect(noindexForUrl('https://octadecimal-website.pages.dev/about/')).toHaveLength(1);

    expect(noindexForUrl('https://octadecimal.com/')).toEqual([]);
    expect(noindexForUrl('https://octadecimal.com/about/')).toEqual([]);
    expect(noindexForUrl('https://octadecimal.com/projects/folkstead/')).toEqual([]);
  });
});
