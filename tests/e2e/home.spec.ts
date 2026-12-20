import { expect, test } from '@playwright/test';

const EXPECTED_PROJECTS = [
  { id: 'emotiona', index: '01', categorySlug: 'games-math', kind: 'image' },
  { id: 'upshot', index: '02', categorySlug: 'devtools', kind: 'image' },
  { id: 'folkstead', index: '03', categorySlug: 'platforms', kind: 'image' },
  { id: 'bloom', index: '04', categorySlug: 'games-math', kind: 'image' },
  { id: 'medspread', index: '05', categorySlug: 'platforms', kind: 'image' },
  { id: 'virtue-crew', index: '06', categorySlug: 'platforms', kind: 'image' },
  { id: 'mle', index: '07', categorySlug: 'devtools', kind: 'image' },
  { id: 'ww-daybed', index: '08', categorySlug: 'craft', kind: 'image' },
] as const;

test.describe('Home page — Dossier Index', () => {
  test('renders hero links, all 30 project rows with trailing-slash links, and zero external image requests', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const rawGithubRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('request', (req) => {
      if (req.url().includes('raw.githubusercontent.com')) {
        rawGithubRequests.push(req.url());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('#hero-name')).toHaveText('Dylan Heyes');

    const resumeLink = page.locator('.d-actions a.resume');
    await expect(resumeLink).toHaveText('Résumé ↗');
    await expect(resumeLink).toHaveAttribute('href', 'https://www.dylanheyes.com');

    await expect(page.locator('.d-actions a', { hasText: 'GitHub ↗' })).toHaveAttribute(
      'href',
      'https://github.com/octadecimal',
    );
    await expect(page.locator('.d-actions a', { hasText: 'LinkedIn ↗' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/dylanheyes/',
    );

    await expect(page.locator('[data-peek-id="quietly"] .ext a')).toHaveCount(1);
    await expect(page.locator('[data-peek-id="quietly"] .ext a')).toHaveAttribute(
      'href', 'https://github.com/octadecimal/quietly',
    );

    const rows = page.locator('#rows li a');
    await expect(rows).toHaveCount(30);

    for (let i = 0; i < EXPECTED_PROJECTS.length; i++) {
      const expected = EXPECTED_PROJECTS[i]!;
      const row = rows.nth(i);
      await expect(row).toHaveAttribute('href', `/projects/${expected.id}/`);
      await expect(row.locator('.idx')).toHaveText(expected.index);
      await expect(row.locator('.n')).toHaveText(expected.id);
      await expect(row.locator('.cat')).toHaveText(expected.categorySlug);
    }

    const imageAudit = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).map((img) => ({
        src: img.currentSrc || img.getAttribute('src') || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      })),
    );
    expect(imageAudit.length).toBe(60);
    await expect(page.locator('#rows .lang-dot')).toHaveCount(30);
    for (const img of imageAudit) {
      expect(img.src).not.toContain('raw.githubusercontent.com');
      expect(img.complete).toBe(true);
      expect(img.naturalWidth).toBeGreaterThan(0);
    }

    expect(rawGithubRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports desktop peek preview via default, hover, focus, j/k, arrows, and 1-8 keys', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const peek = page.locator('#d-peek');
    const activePanel = () => peek.locator('.d-peek-panel:not([hidden])');
    const activeRow = () => page.locator('#rows a.on');

    await expect(peek).toBeVisible();
    await expect(activeRow()).toHaveAttribute('data-project-id', 'emotiona');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'emotiona');
    await expect(activePanel().locator('.d-card-head .c')).toContainText('cat projects/emotiona');
    await expect(activePanel().locator('a.go')).toHaveAttribute('href', '/projects/emotiona/');
    await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();

    // Hover switches to Upshot (including live link)
    await page.locator('#rows a[data-project-id="upshot"]').hover();
    await expect(activeRow()).toHaveAttribute('data-project-id', 'upshot');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'upshot');
    await expect(activePanel().locator('.d-card-foot .ext a', { hasText: 'upshot-plugin.com ↗' })).toHaveAttribute(
      'href',
      'https://www.upshot-plugin.com',
    );
    await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();

    // Focus switches to Bay Window Daybed
    await page.locator('#rows a[data-project-id="ww-daybed"]').focus();
    await expect(activeRow()).toHaveAttribute('data-project-id', 'ww-daybed');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'ww-daybed');
    await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();

    // Move focus away from the row link before keyboard shortcuts
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });

    // j moves 08 -> 09 (homespace), then 1 jumps to 01 (emotiona)
    await page.keyboard.press('j');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'homespace');
    await page.keyboard.press('1');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'emotiona');

    // ArrowDown moves 01 -> 02
    await page.keyboard.press('ArrowDown');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'upshot');

    // k moves 02 -> 01
    await page.keyboard.press('k');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'emotiona');

    // ArrowUp wraps 01 -> 30 (breeze)
    await page.keyboard.press('ArrowUp');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'breeze');

    // Number key 3 selects Folkstead (screenshot-backed)
    await page.keyboard.press('3');
    await expect(activeRow()).toHaveAttribute('data-project-id', 'folkstead');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'folkstead');
    await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();

    // Number keys 4, 5, 6, 7 select screenshot-backed projects (Bloom, Medspread, Virtue Crew, MLE Platform)
    for (const [key, slug] of [
      ['4', 'bloom'],
      ['5', 'medspread'],
      ['6', 'virtue-crew'],
      ['7', 'mle'],
    ] as const) {
      await page.keyboard.press(key);
      await expect(activeRow()).toHaveAttribute('data-project-id', slug);
      await expect(activePanel()).toHaveAttribute('data-peek-id', slug);
      await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();
    }

    // Number key 8 selects Bay Window Daybed
    await page.keyboard.press('8');
    await expect(activeRow()).toHaveAttribute('data-project-id', 'ww-daybed');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'ww-daybed');
    await expect(activePanel().locator('.d-card-media img.shot')).toBeVisible();

    // Typing inside the search dialog does not hijack peek selection
    await page.keyboard.press('1');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'emotiona');
    await page.keyboard.press('/');
    await page.getByRole('textbox').pressSequentially('j4k');
    await page.keyboard.press('Escape');
    await expect(activePanel()).toHaveAttribute('data-peek-id', 'emotiona');
  });

  test('renders compact 88x55 thumbnails on mobile and keeps sticky header without overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.locator('#d-peek')).toBeHidden();
    await expect(page.locator('.d-keys')).toBeHidden();

    const thumbs = page.locator('#rows .mthumb');
    await expect(thumbs).toHaveCount(30);

    for (let i = 0; i < EXPECTED_PROJECTS.length; i++) {
      const expected = EXPECTED_PROJECTS[i]!;
      const thumb = thumbs.nth(i);
      await expect(thumb).toBeVisible();
      const box = await thumb.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.width)).toBe(88);
      expect(Math.round(box!.height)).toBe(55);

      if (expected.kind === 'image') {
        const img = thumb.locator('img.shot');
        await expect(img).toBeVisible();
        const loaded = await img.evaluate(
          (el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0,
        );
        expect(loaded).toBe(true);
      } else {
        await expect(thumb.locator('svg.shot')).toBeVisible();
        await expect(thumb.locator('img')).toHaveCount(0);
      }
    }

    const initialOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(initialOverflow).toBeLessThanOrEqual(0);

    const heroBottom = await page.evaluate(() => {
      const hero = document.getElementById('hero-name')!;
      return Math.round(hero.getBoundingClientRect().bottom + window.scrollY);
    });
    await page.evaluate((y) => window.scrollTo(0, y), heroBottom + 60);

    await expect(page.locator('.hdr .wrap')).toHaveCSS('height', '56px');
    expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
    await expect(page.locator('.brand')).toBeVisible();

    const stuckOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(stuckOverflow).toBeLessThanOrEqual(0);
  });

  test('keeps sticky header on desktop scroll with click-to-top and zero overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const heroBottom = await page.evaluate(() => {
      const hero = document.getElementById('hero-name')!;
      return Math.round(hero.getBoundingClientRect().bottom + window.scrollY);
    });
    await page.evaluate((y) => window.scrollTo(0, y), heroBottom + 60);

    await expect(page.locator('.hdr .wrap')).toHaveCSS('height', '60px');
    expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
    await expect(page.locator('.brand')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await page.locator('.brand').click();
    await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeLessThan(20);
  });

});
