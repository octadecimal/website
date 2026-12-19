import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const ROOT_DIR = process.cwd();
const PUBLIC_HEADERS_PATH = path.join(ROOT_DIR, 'public', '_headers');
const DIST_HEADERS_PATH = path.join(ROOT_DIR, 'dist', '_headers');

test.describe('Cloudflare Pages deployment assets', () => {
  test('ships dist/_headers matching public/_headers byte-for-byte', () => {
    expect(fs.existsSync(PUBLIC_HEADERS_PATH)).toBe(true);
    expect(fs.existsSync(DIST_HEADERS_PATH)).toBe(true);

    const publicBytes = fs.readFileSync(PUBLIC_HEADERS_PATH);
    const distBytes = fs.readFileSync(DIST_HEADERS_PATH);
    expect(distBytes.equals(publicBytes)).toBe(true);
  });

  test('emits built stylesheet, script, image, and font assets on / under /_astro/', async ({
    page,
  }) => {
    const astroAssetResponses = new Map<string, { status: number; contentType: string }>();

    page.on('response', (response) => {
      const url = new URL(response.url());
      if (url.pathname.startsWith('/_astro/')) {
        astroAssetResponses.set(url.pathname, {
          status: response.status(),
          contentType: response.headers()['content-type'] ?? '',
        });
      }
    });

    const response = await page.goto('/', { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);

    const assetPaths = await page.evaluate(() => {
      const stylesheets = [...document.querySelectorAll('link[rel="stylesheet"]')]
        .map((el) => el.getAttribute('href'))
        .filter((href): href is string => Boolean(href));
      const scripts = [...document.querySelectorAll('script[src]')]
        .map((el) => el.getAttribute('src'))
        .filter((src): src is string => Boolean(src));
      const images = [...document.querySelectorAll('img[src]')]
        .map((el) => el.getAttribute('src'))
        .filter((src): src is string => src !== null && src.length > 0 && !src.startsWith('data:'));
      return { stylesheets, scripts, images };
    });

    expect(assetPaths.stylesheets.length).toBeGreaterThan(0);
    for (const href of assetPaths.stylesheets) {
      expect(href, `Stylesheet ${href} should live under /_astro/`).toMatch(/^\/_astro\//);
    }

    expect(assetPaths.scripts.length).toBeGreaterThan(0);
    for (const src of assetPaths.scripts) {
      expect(src, `Script ${src} should live under /_astro/`).toMatch(/^\/_astro\//);
    }

    expect(assetPaths.images.length).toBeGreaterThan(0);
    for (const src of assetPaths.images) {
      expect(src, `Image ${src} should live under /_astro/`).toMatch(/^\/_astro\//);
    }

    const loadedPaths = [...astroAssetResponses.keys()];
    expect(loadedPaths.some((p) => p.endsWith('.css'))).toBe(true);
    expect(loadedPaths.some((p) => p.endsWith('.js'))).toBe(true);
    expect(loadedPaths.some((p) => /\.(webp|png|jpe?g|avif)$/i.test(p))).toBe(true);
    expect(loadedPaths.some((p) => /\.woff2?$/i.test(p))).toBe(true);

    for (const [assetPath, info] of astroAssetResponses) {
      expect(info.status, `Asset ${assetPath} should return 200`).toBe(200);
    }
  });
});
