import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// HTML also maps numeric references to Windows-1252 byte 0x97 to U+2014.
const EM_DASH = /\u2014|&mdash;|&#0*(?:8212|151)(?!\d)|&#[xX]0*(?:2014|97)(?![\da-fA-F])/;

export function auditBuiltPunctuation(output: string, expectedPages: readonly string[]): string[] {
  if (!existsSync(output) || !statSync(output).isDirectory()) {
    return ['Build output directory is missing'];
  }

  const pages = new Map<string, string>();
  for (const entry of readdirSync(output, { recursive: true, withFileTypes: true })) {
    if (entry.isFile() && /\.html$/i.test(entry.name)) {
      const file = join(entry.parentPath, entry.name);
      pages.set(relative(output, file).split(sep).join('/'), file);
    }
  }

  const issues = expectedPages.filter((page) => !pages.has(page)).map((page) => `Missing page: ${page}`);
  for (const page of [...pages.keys()].sort()) {
    if (EM_DASH.test(readFileSync(pages.get(page)!, 'utf8'))) {
      issues.push(`Em dash: ${page}`);
    }
  }
  return issues;
}
