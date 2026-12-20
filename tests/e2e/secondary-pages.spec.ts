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
    await expect(main.locator('.role')).toHaveText('Principal Software Architect & hands-on engineer');
    await expect(main.locator('dt')).toHaveText([
      'Based in', 'Programming since', 'Professional', 'Casino iGaming', 'GitHub', 'LinkedIn',
    ]);
    await expect(main.locator('dd').filter({ hasNot: page.getByRole('link') })).toHaveText([
      'Las Vegas, NV', '1998, self-taught', '18 years', '16 years',
    ]);
    await expect(main.locator('.big')).toHaveText(
      'Building platforms, developer tools, deterministic game engines, and parametric furniture.',
    );
    await expect(main.locator('.bio p')).toHaveText([
      "I'm self-taught. I started programming in 1998 and have built software professionally for 18 years, 16 of them in casino iGaming, including Principal Architect and Lead Game Developer roles at MahiGaming (Games Global).",
      'There I designed organization-wide game platforms, custom engines, visual node-graph editors, and shared runtimes shipping 100+ regulated titles.',
      'Outside of work I build independent community apps, multi-agent coding tools, deterministic Rust slot-math studios, parametric woodworking furniture, and pizza from scratch.',
    ]);
    await expect(main.locator('.focus li strong')).toHaveText([
      'Platforms & Communities', 'AI Developer Tooling', 'Deterministic Game Math & Engines',
      'Parametric CAD & Woodworking',
    ]);
    await expect(main.locator('.focus .no')).toHaveText(['01', '02', '03', '04']);
    await expect(main.locator('.stack-item')).toHaveText([
      'TypeScript', 'React', 'Rust', 'C#', 'Python', 'NestJS', 'Unity', 'Blender',
    ]);
    await expect(main.locator('.stackline i')).toHaveText(Array<string>(7).fill('/'));
    await expect(main.getByRole('heading', { name: 'Full work history, patents & printable résumé' })).toBeVisible();
    await expect(main.locator('.handoff p')).toHaveText(
      'Work history, patent details, and PDF/DOCX downloads live at dylanheyes.com.',
    );
    await expect(page.locator('body')).not.toContainText(/120\s*m|million rounds/i);
    const metadata = await page.locator('meta[content]').evaluateAll(
      (tags) => tags.map((tag) => tag.getAttribute('content')).join(' '),
    );
    expect(metadata).not.toMatch(/120\s*m|million rounds/i);

    for (const [name, url] of [
      ['octadecimal', 'https://github.com/octadecimal'],
      ['in/dylanheyes', 'https://www.linkedin.com/in/dylanheyes/'],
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
        const stackline = page.locator('.stackline');
        if (viewport.width >= 1440) {
          await expect(stackline).toHaveCSS('height', '39px');
        }
        if (desktop) {
          expect((await profile.boundingBox())?.y).toBe(96);
        } else {
          expect((await profile.boundingBox())?.y).toBeLessThan(0);
          expect((await stackline.boundingBox())?.height).toBeGreaterThan(30);
          const positions = await page.locator('.focus li').evaluateAll((rows) =>
            rows.map((row) => {
              const [number, title, detail] = Array.from(row.children, (element) =>
                element.getBoundingClientRect(),
              );
              return {
                numberEnds: number!.right,
                titleStarts: title!.left,
                titleEnds: title!.bottom,
                descriptionStarts: detail!.top,
              };
            }),
          );
          expect(positions).toHaveLength(4);
          for (const position of positions) {
            expect(position.numberEnds).toBeLessThan(position.titleStarts);
            expect(position.titleEnds).toBeLessThan(position.descriptionStarts);
          }
        }
      });
    }
  }
});
