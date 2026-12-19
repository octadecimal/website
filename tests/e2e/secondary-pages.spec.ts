import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

test.describe('retired /archive/ redirect configuration', () => {
  test('omits dist/archive/index.html and ships Cloudflare Pages 301 redirects to /#catalog', () => {
    expect(fs.existsSync(path.join(DIST_DIR, 'archive', 'index.html'))).toBe(false);

    const redirectsPath = path.join(DIST_DIR, '_redirects');
    expect(fs.existsSync(redirectsPath)).toBe(true);

    const lines = fs
      .readFileSync(redirectsPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    expect(lines).toContain('/archive /#catalog 301');
    expect(lines).toContain('/archive/ /#catalog 301');
  });
});

test.describe('/about/ page', () => {
  test('renders man header, bio, 4 focus areas, core stack, elsewhere links, and dylanheyes.com handoff', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/about/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('#hero-name')).toHaveText('Dylan Heyes');
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText('about');
    await expect(page.locator('.man-bar')).toContainText('OCTADECIMAL(1)');
    await expect(page.locator('.man-bar')).toContainText('LAS VEGAS, NV');

    await expect(page.locator('.focus-card')).toHaveCount(4);
    await expect(page.locator('.stack-chips li')).toHaveCount(8);

    const elsewhere = page.locator('.elsewhere-list a');
    await expect(elsewhere).toHaveCount(3);
    await expect(page.locator('.elsewhere-list')).toContainText('GitHub');
    await expect(page.locator('.elsewhere-list')).toContainText('LinkedIn');
    await expect(page.locator('.elsewhere-list')).toContainText('dylanheyes.com');

    const handoffLink = page.locator('.resume-handoff a.handoff-cta');
    await expect(handoffLink).toHaveAttribute('href', 'https://www.dylanheyes.com');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports sticky header handoff and zero horizontal overflow on desktop and mobile', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/about/');

      const hdrWrap = page.locator('#hdr-wrap');
      const topBar = page.locator('.d-top-bar');

      await expect(hdrWrap).not.toHaveClass(/\bstuck\b/);
      const initial = await page.evaluate(() => {
        const hero = document.getElementById('hero-name')!;
        return {
          heroBottom: Math.round(hero.getBoundingClientRect().bottom + window.scrollY),
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(initial.overflowX).toBeLessThanOrEqual(0);

      await page.evaluate((y) => window.scrollTo(0, y), initial.heroBottom + 60);
      await expect(hdrWrap).toHaveClass(/\bstuck\b/);
      await expect(page.locator('#stuck-label')).toHaveText('About');
      await expect
        .poll(async () => Math.round((await topBar.boundingBox())?.height ?? 0))
        .toBe(52);

      const stuckOverflowX = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(stuckOverflowX).toBeLessThanOrEqual(0);
    }
  });
});
