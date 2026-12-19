import { expect, test } from '@playwright/test';

test.describe('shared shell invariants', () => {
  test('renders head metadata with canonical trailing-slash URL and absolute og:image', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://octadecimal.com/');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/^https:\/\/octadecimal\.com\/.+\.png$/);

    const iconHrefs = [
      await page.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute('href'),
      await page.locator('link[rel="icon"][href$=".ico"]').getAttribute('href'),
      await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'),
    ];
    expect(iconHrefs).toEqual(['/favicon.svg', '/favicon.ico', '/apple-touch-icon.png']);
    for (const href of iconHrefs) {
      const iconRes = await page.request.get(href!);
      expect(iconRes.status(), `Icon asset ${href} should resolve 200`).toBe(200);
    }
    await expect(page.locator('.d-brand .d-brand-mark')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('cycles themes via button and t shortcut with reload persistence', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const themeBtn = page.locator('#site-theme');

    await expect(html).toHaveAttribute('data-theme', 'phosphor');
    await expect(themeBtn).toHaveAttribute('aria-label', 'Cycle theme (current: phosphor)');
    await expect(themeBtn.locator('.t-lbl')).toHaveText('phosphor');

    await themeBtn.click();
    await expect(html).toHaveAttribute('data-theme', 'slate');
    await expect(themeBtn).toHaveAttribute('aria-label', 'Cycle theme (current: slate)');
    await expect(themeBtn.locator('.t-lbl')).toHaveText('slate');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'slate');
    await expect(themeBtn).toHaveAttribute('aria-label', 'Cycle theme (current: slate)');
    await expect(themeBtn.locator('.t-lbl')).toHaveText('slate');

    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme', 'paper');
    await expect(themeBtn).toHaveAttribute('aria-label', 'Cycle theme (current: paper)');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'paper');

    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme', 'phosphor');
  });

  test('focuses command prompt with / and reports inline command feedback', async ({ page }) => {
    await page.goto('/');

    const cmdInput = page.locator('#cmd');
    const status = page.locator('#cmd-status');

    await page.keyboard.press('/');
    await expect(cmdInput).toBeFocused();

    await cmdInput.fill('ls');
    await cmdInput.press('Enter');
    for (const slug of [
      'folkstead',
      'upshot',
      'emotiona',
      'bloom',
      'medspread',
      'homespace',
      'mle',
      'ww-daybed',
    ]) {
      await expect(status).toContainText(slug);
    }

    await cmdInput.fill('theme paper');
    await cmdInput.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(status).toContainText('paper');

    await cmdInput.fill('theme invalid');
    await cmdInput.press('Enter');
    await expect(status).toContainText('phosphor');
    await expect(status).toContainText('slate');
    await expect(status).toContainText('paper');

    await cmdInput.fill('help');
    await cmdInput.press('Enter');
    await expect(status).toContainText('commands:');
  });

  test('shrinks sticky header on desktop scroll with zero layout shift', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const hdrWrap = page.locator('#hdr-wrap');
    const topBar = page.locator('.d-top-bar');
    const stuckName = page.locator('#stuck-name');

    await expect(hdrWrap).not.toHaveClass(/\bstuck\b/);
    const initialMetrics = await page.evaluate(() => {
      const wrap = document.getElementById('hdr-wrap')!;
      const bar = document.querySelector('.d-top-bar')!;
      const main = document.querySelector('main')!;
      const hero = document.getElementById('hero-name')!;
      return {
        wrapHeight: Math.round(wrap.getBoundingClientRect().height),
        barHeight: Math.round(bar.getBoundingClientRect().height),
        mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
        heroBottom: Math.round(hero.getBoundingClientRect().bottom + window.scrollY),
      };
    });

    expect(initialMetrics.wrapHeight).toBe(72);
    expect(initialMetrics.barHeight).toBe(72);

    await page.evaluate((y) => window.scrollTo(0, y), initialMetrics.heroBottom + 60);
    await expect(hdrWrap).toHaveClass(/\bstuck\b/);
    await expect(stuckName).toHaveAttribute('tabindex', '0');

    // Wait for CSS height transition to settle
    await expect
      .poll(async () => Math.round((await topBar.boundingBox())?.height ?? 0))
      .toBe(52);

    const stuckMetrics = await page.evaluate(() => {
      const wrap = document.getElementById('hdr-wrap')!;
      const main = document.querySelector('main')!;
      return {
        wrapHeight: Math.round(wrap.getBoundingClientRect().height),
        mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

    expect(stuckMetrics.wrapHeight).toBe(72);
    expect(stuckMetrics.mainDocTop).toBe(initialMetrics.mainDocTop);
    expect(stuckMetrics.overflowX).toBeLessThanOrEqual(0);
  });

  test('shrinks sticky header on mobile scroll with zero layout shift and no horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const hdrWrap = page.locator('#hdr-wrap');
    const topBar = page.locator('.d-top-bar');

    await expect(hdrWrap).not.toHaveClass(/\bstuck\b/);
    const initialMetrics = await page.evaluate(() => {
      const wrap = document.getElementById('hdr-wrap')!;
      const bar = document.querySelector('.d-top-bar')!;
      const main = document.querySelector('main')!;
      const hero = document.getElementById('hero-name')!;
      return {
        wrapHeight: Math.round(wrap.getBoundingClientRect().height),
        barHeight: Math.round(bar.getBoundingClientRect().height),
        mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
        heroBottom: Math.round(hero.getBoundingClientRect().bottom + window.scrollY),
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

    expect(initialMetrics.wrapHeight).toBe(98);
    expect(initialMetrics.barHeight).toBe(98);
    expect(initialMetrics.overflowX).toBeLessThanOrEqual(0);

    await page.evaluate((y) => window.scrollTo(0, y), initialMetrics.heroBottom + 60);
    await expect(hdrWrap).toHaveClass(/\bstuck\b/);

    await expect
      .poll(async () => Math.round((await topBar.boundingBox())?.height ?? 0))
      .toBe(52);

    const stuckMetrics = await page.evaluate(() => {
      const wrap = document.getElementById('hdr-wrap')!;
      const main = document.querySelector('main')!;
      return {
        wrapHeight: Math.round(wrap.getBoundingClientRect().height),
        mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

    expect(stuckMetrics.wrapHeight).toBe(98);
    expect(stuckMetrics.mainDocTop).toBe(initialMetrics.mainDocTop);
    expect(stuckMetrics.overflowX).toBeLessThanOrEqual(0);
  });
});
