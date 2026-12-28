import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

test.describe('retired /archive/ redirect configuration', () => {
  test('omits dist/archive/index.html and ships Cloudflare Pages 301 redirects to /', () => {
    expect(fs.existsSync(path.join(DIST_DIR, 'archive', 'index.html'))).toBe(false);
    const redirectsPath = path.join(DIST_DIR, '_redirects');
    expect(fs.existsSync(redirectsPath)).toBe(true);
    const lines = fs
      .readFileSync(redirectsPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    expect(lines).toContain('/archive / 301');
    expect(lines).toContain('/archive/ / 301');
  });
});

test.describe('/about/ page', () => {
  test('shows the approved profile, biography, focus areas, stack and résumé links', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    expect((await page.goto('/about/'))?.status()).toBe(200);
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Dylan Heyes');
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText('About');
    await expect(main.locator('.role')).toHaveText('Principal Software Architect');
    await expect(main.locator('dt')).toHaveText([
      'Based in', 'Programming since', 'Professional', 'Casino iGaming', 'Status',
    ]);
    await expect(main.locator('dd').filter({ hasNot: page.getByRole('link') })).toHaveText([
      'Las Vegas, NV', '1998', '18 years', '16 years', 'Open to work',
    ]);
    await expect(main.locator('.big')).toHaveText(
      'Game platforms by trade. Apps, dev tools, and woodworking for the love of it.',
    );
    await expect(main.locator('.bio p')).toHaveText([
      "I started programming in 1998 because I loved it, and I still do. I've built software professionally for 18 years, 16 of them in regulated casino gaming: building a casino engine from scratch at Genesis Gaming, leading the Flash-to-HTML5 engine migration at Gamesys, and most recently serving as Lead Game Developer and then Principal Architect at MahiGaming (Games Global).",
      "At MahiGaming I designed the game platform that replaced the legacy stack across four studios: a custom game engine with a rich, interactive visual authoring environment, now behind 100+ games. I also led a generative-AI initiative for slot development, and I'm a co-inventor on a 2026 U.S. patent for seed-based reel features.",
      "As of December 2026, games built on that platform under my engineering and technical leadership accounted for 4 of the top 10 and 10 of the top 20 in SlotCatalog’s UK Top Slots rankings.",
      "Lately I've been having fun building and launching apps. My main passion project is Slotbench, a suite of tools that uses generative AI to help creators build slot games that are fun to play. Away from the keyboard, I enjoy woodworking and making pizza from scratch.",
    ]);
    await expect(main.locator('.focus li strong')).toHaveText([
      'Platforms & Communities', 'AI Developer Tooling', 'Deterministic Game Math & Engines',
      'Parametric CAD & Woodworking',
    ]);
    await expect(main.locator('.focus .detail')).toHaveText([
      'Independent social spaces, meetup coordination, and self-hostable TypeScript systems.',
      'Tools that let coding agents plan, test, and review work the way a careful team would.',
      'Game math that gives the same answer every time, from the design tool to the live server.',
      'Python and Blender generators that turn room measurements into 3D models and shop cut lists.',
    ]);
    await expect(main.locator('.stack-item')).toHaveText([
      'TypeScript', 'React', 'Rust', 'C#', 'Python', 'NestJS', 'Unity', 'Blender',
    ]);
    await expect(main.getByRole('heading', { name: 'Full work history, patents & printable résumé' })).toBeVisible();
    await expect(main.locator('.handoff p')).toHaveText(
      'Work history, patent details, and PDF/DOCX downloads live at dylanheyes.com.',
    );
    await expect(page.locator('body')).not.toContainText(/120\s*m|million rounds/i);
    await expect(main.getByRole('heading', { name: "What I'm looking for" })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:dheyes@gmail.com');
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      await expect(page.locator(selector)).toHaveAttribute('content', await main.locator('.bio p').first().innerText());
    }
    const metadata = await page.locator('meta[content]').evaluateAll(
      (tags) => tags.map((tag) => tag.getAttribute('content')).join(' '),
    );
    expect(metadata).not.toMatch(/120\s*m|million rounds/i);

    for (const [name, url] of [
      ['SlotCatalog’s UK Top Slots rankings', 'https://slotcatalog.com/en-gb/best-online-slots'],
      ['Slotbench', 'https://www.slotbench.com'],
      ['GitHub octadecimal', 'https://github.com/octadecimal'],
      ['LinkedIn in/dylanheyes', 'https://www.linkedin.com/in/dylanheyes/'],
      ['Résumé', 'https://www.dylanheyes.com'],
      ['Open résumé', 'https://www.dylanheyes.com'],
    ] as const) {
      const link = main.getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', url);
      await link.focus();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await expect(link).toHaveCSS('outline-width', '2px');
    }

    expect(errors).toEqual([]);
  });

  for (const theme of ['ink', 'paper'] as const) {
    for (const viewport of [
      { width: 1600, height: 900 },
      { width: 1440, height: 900 },
      { width: 1280, height: 900 },
      { width: 1024, height: 900 },
      { width: 390, height: 844 },
    ]) {
      test(`keeps the ${theme} layout within ${viewport.width}px throughout the About page`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.addInitScript((value) => localStorage.setItem('octadecimal-theme', value), theme);
        await page.goto('/about/');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const profile = page.locator('.aside');
        const desktop = viewport.width > 820;
        await expect(profile).toHaveCSS('position', desktop ? 'sticky' : 'static');
        const background = page.getByRole('heading', { name: 'Background' });
        const stack = page.getByRole('heading', { name: 'Core stack' });
        const handoff = page.getByRole('link', { name: 'Open résumé', exact: true });

        for (const section of [background, stack, handoff]) {
          await section.scrollIntoViewIfNeeded();
          expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
          await expect(section).toBeInViewport();
        }

        await page.evaluate(() => window.scrollTo(0, 360));
        const column = (await page.locator('.amain').boundingBox())!;
        for (const chip of await page.locator('.stack-item').all()) {
          const bounds = (await chip.boundingBox())!;
          expect(bounds.x).toBeGreaterThanOrEqual(column.x);
          expect(bounds.x + bounds.width).toBeLessThanOrEqual(column.x + column.width);
        }
        await expect(page.getByText('Blender', { exact: true })).toBeVisible();
        const profileY = (await profile.boundingBox())!.y;
        if (desktop) {
          expect(profileY).toBe(96);
        } else {
          expect(profileY).toBeLessThan(0);
        }
      });
    }
  }
});
