import { expect, test } from '@playwright/test';

test.describe('/archive/ page', () => {
  test('renders 7 repositories, filters by domain with live count, and keeps >= 44px tap targets', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/archive/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('#hero-name')).toHaveText('Archive');
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText('archive');

    const countEl = page.locator('#archive-count');
    const visibleRows = page.locator('#archive-rows li:visible');

    await expect(countEl).toHaveText('7 public repositories');
    await expect(visibleRows).toHaveCount(7);

    const allBtn = page.getByRole('button', { name: 'all' });
    const gamesBtn = page.getByRole('button', { name: 'games' });
    const frameworksBtn = page.getByRole('button', { name: 'frameworks' });
    const librariesBtn = page.getByRole('button', { name: 'libraries' });

    await expect(allBtn).toHaveAttribute('aria-pressed', 'true');

    for (const btn of [allBtn, gamesBtn, frameworksBtn, librariesBtn]) {
      const box = await btn.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }

    await gamesBtn.click();
    await expect(gamesBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(allBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(visibleRows).toHaveCount(3);
    await expect(countEl).toHaveText('3 public repositories');

    await frameworksBtn.click();
    await expect(frameworksBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(gamesBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(visibleRows).toHaveCount(3);
    await expect(countEl).toHaveText('3 public repositories');

    await librariesBtn.click();
    await expect(librariesBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleRows).toHaveCount(1);
    await expect(countEl).toHaveText('1 public repository');

    await allBtn.click();
    await expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleRows).toHaveCount(7);
    await expect(countEl).toHaveText('7 public repositories');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports sticky header handoff and zero horizontal overflow on desktop and mobile', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1280, height: 800, expectedWrap: 72 },
      { width: 390, height: 844, expectedWrap: 98 },
    ]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/archive/');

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
      await expect(page.locator('#stuck-label')).toHaveText('Archive');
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
