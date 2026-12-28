import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { parse } from 'yaml';
import type { ProjectFrontmatter } from '../../src/lib/project-schema';

const SITE_ORIGIN = 'https://octadecimal.com';

const CANONICAL_ROUTES = [
  '/',
  '/about/',
  '/projects/folkstead/',
  '/projects/upshot/',
  '/projects/emotiona/',
  '/projects/bloom/',
  '/projects/medspread/',
  '/projects/homespace/',
  '/projects/mle/',
  '/projects/ww-daybed/',
  '/projects/virtue-crew/',
  '/projects/mesh/',
  '/projects/quietly/',
  '/projects/spacer/',
  '/projects/storm/',
  '/projects/bloom-unity/',
  '/projects/o8/',
  '/projects/slotr/',
  '/projects/longlost-unity/',
  '/projects/chisel/',
  '/projects/rust-slotsim/',
  '/projects/cs-genetic-reelstrips/',
  '/projects/octane-core/',
  '/projects/hx-neato-core/',
  '/projects/alchemical/',
  '/projects/unity-terrain-gen/',
  '/projects/voyage/',
  '/projects/nodebend/',
  '/projects/curvebend/',
  '/projects/neuralsense/',
  '/projects/tilebreeze/',
  '/projects/breeze/',
  '/projects/tapjob/',
  '/projects/scenaria/',
] as const;

const THEMES = ['ink', 'paper'] as const;
const RETIRED_COPY = /\$\s*(?:whoami|man dylan-heyes)|Dossier Peek|120\s*(?:M|million)[ +]*(?:[\w-]+ ){0,4}rounds\b/i;
const RETIRED_IDS = ['catalog', 'catalog-rows', 'dossier-peek', 'prompt-form', 'cmd', 'cmd-status'];

const DIST_DIR = path.resolve(process.cwd(), 'dist');

function routeToDistHtmlPath(route: string): string {
  const clean = route.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
}

function dossierTabCount(route: string): number {
  if (!route.startsWith('/projects/')) return 0;

  const slug = route.split('/')[2];
  const markdown = fs.readFileSync(path.join('src', 'content', 'projects', `${slug}.md`), 'utf8');
  const { media }: Pick<ProjectFrontmatter, 'media'> = parse(markdown.split(/^---\s*$/m)[1]!);
  return media.length + 1; // Architecture follows the authored screenshots.
}

function attachTrackers(page: Page, expectedMissingPath?: string) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const rawGithubRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const { url } = msg.location();
    // Chromium logs the deliberately missing document as an HTTP error.
    if (expectedMissingPath && url === new URL(expectedMissingPath, page.url()).href &&
        /^Failed to load resource:.*\b404\b/.test(msg.text())) return;
    consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('request', (req) => {
    if (req.url().includes('raw.githubusercontent.com')) {
      rawGithubRequests.push(req.url());
    }
  });

  return { consoleErrors, pageErrors, rawGithubRequests };
}

test.describe('site-wide 34-route integration audit', () => {
  test('all 34 canonical routes return 200 with zero errors, loaded local images, and zero raw.githubusercontent.com requests', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    const tracker = attachTrackers(page);

    for (const route of CANONICAL_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);

      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('button', { name: 'Search projects' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Switch theme' })).toBeVisible();

      // Verify every <img> loads cleanly with local src (zero raw.githubusercontent.com)
      await page.evaluate(async () => {
        await Promise.all(Array.from(document.images, (image) => {
          image.loading = 'eager';
          return image.decode();
        }));
      });
      const images = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img')).map((img) => ({
          src: img.currentSrc || img.getAttribute('src') || '',
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        })),
      );

      for (const img of images) {
        expect(img.src, `Image on ${route} must not hotlink raw.githubusercontent.com`).not.toContain(
          'raw.githubusercontent.com',
        );
        expect(new URL(img.src).origin, `Image origin on ${route}`).toBe(new URL(page.url()).origin);
        expect(img.complete, `Image "${img.src}" on ${route} must complete loading`).toBe(true);
        expect(
          img.naturalWidth,
          `Image "${img.src}" on ${route} must have naturalWidth > 0`,
        ).toBeGreaterThan(0);
      }
    }

    expect(tracker.rawGithubRequests).toEqual([]);
    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test('404 page (dist/404.html and unknown routes) renders not-found page with recovery links and zero errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    expect(fs.existsSync(path.join(DIST_DIR, '404.html'))).toBe(true);

    const missingPath = '/nonexistent-route/';
    const tracker = attachTrackers(page, missingPath);

    // Unknown trailing-slash route serves the custom 404.html with HTTP 404 status
    const missingRes = await page.goto(missingPath, { waitUntil: 'networkidle' });
    expect(missingRes?.status()).toBe(404);
    await expect(page.locator('main h1')).toContainText('Page not found');
    await expect(page.locator('.nf-code')).toContainText('404');

    // Direct /404.html renders cleanly with zero console/page errors
    const directRes = await page.goto('/404.html', { waitUntil: 'networkidle' });
    expect(directRes?.status()).toBe(200);
    await expect(page.locator('main h1')).toContainText('Page not found');

    const homeLink = page.locator('main a[href="/"]').first();
    await expect(homeLink).toBeVisible();
    await expect(page.locator('main a[href="/about/"]').first()).toBeVisible();
    await expect(page.locator('a[href*="/archive"]')).toHaveCount(0);

    // Quick return link navigates back to /
    await homeLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.nav [aria-current]')).toHaveText('Work');

    expect(tracker.rawGithubRequests).toEqual([]);
    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  for (const theme of THEMES) {
    test(`filtered work, adjacent projects, About and search stay connected in ${theme}`, async ({ page }) => {
      const tracker = attachTrackers(page);
      await page.setViewportSize(theme === 'paper'
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 });
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          document.documentElement.dataset['themeAtLoad'] =
            document.documentElement.dataset['theme'];
        }, { once: true });
      });

      const checkArrival = async (route: string) => {
        await expect(page).toHaveURL(new URL(route, page.url()).href);
        await expect(page.locator('html')).toHaveAttribute('data-theme-at-load', theme);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      };

      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
      await page.getByRole('button', { name: 'Switch theme' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
      if (theme === 'ink') await page.keyboard.press('t');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

      const index = page.getByRole('region', { name: 'Full index' });
      const filter = index.getByRole('button', { name: /^Games & Math / });
      await filter.click();
      await expect(filter).toHaveAttribute('aria-pressed', 'true');
      await expect(index.getByRole('link', { name: /Upshot/ })).toHaveCount(0);
      await expect(index.getByRole('link', { name: /Scenaria/ })).toBeVisible();
      await index.getByRole('link', { name: /Emotiona/ }).click();
      await checkArrival('/projects/emotiona/');

      await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Games & Math' }).click();
      await checkArrival('/?domain=games-math#index');
      await expect(filter).toHaveAttribute('aria-pressed', 'true');
      await index.getByRole('link', { name: /Emotiona/ }).click();
      await checkArrival('/projects/emotiona/');

      const pager = page.getByRole('navigation', { name: 'Adjacent projects' });
      await pager.getByRole('link', { name: 'Next: Scenaria' }).click();
      await checkArrival('/projects/scenaria/');

      const sections = page.getByRole('navigation', { name: 'Sections' });
      await sections.getByRole('link', { name: 'About' }).click();
      await checkArrival('/about/');
      await expect(sections.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');

      await page.keyboard.press('/');
      const searchInput = page.getByRole('dialog').getByRole('textbox');
      await expect(searchInput).toBeFocused();
      await searchInput.fill('Chisel');
      await searchInput.press('Enter');
      await checkArrival('/projects/chisel/');

      await sections.getByRole('link', { name: 'Work' }).click();
      await checkArrival('/');
      await expect(sections.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');

      await page.reload();
      await checkArrival('/');
      expect(tracker.consoleErrors).toEqual([]);
      expect(tracker.pageErrors).toEqual([]);
      expect(tracker.rawGithubRequests).toEqual([]);
    });
  }

  test.describe('static navigation', () => {
    test.use({ javaScriptEnabled: false });

    test('all Full index links, the dossier pager and recovery work without scripts', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
      const index = page.getByRole('region', { name: 'Full index' });
      await expect(index.getByRole('link')).toHaveCount(32);
      await expect(index.getByRole('group', { name: 'Filter by domain' })).toBeHidden();
      await index.getByRole('link', { name: /Emotiona/ }).click();
      await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
      await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Games & Math' }).click();
      await expect(page).toHaveURL(/\/\?domain=games-math#index$/);
      await expect(index.getByRole('link')).toHaveCount(32);
      await index.getByRole('link', { name: /Emotiona/ }).click();
      await page.getByRole('link', { name: 'Next: Scenaria' }).click();
      await expect(page).toHaveURL(/\/projects\/scenaria\/$/);
      await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'About' }).click();
      await expect(page).toHaveURL(/\/about\/$/);

      const response = await page.goto('/nonexistent-route/');
      expect(response?.status()).toBe(404);
      await page.getByRole('link', { name: 'Return to projects' }).click();
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test('search reaches project pages from every type of page', async ({ page }) => {
    const tracker = attachTrackers(page);
    for (const route of ['/', '/projects/chisel/', '/about/', '/404.html']) {
      await page.goto(route);
      await page.keyboard.press('/');
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('link')).toHaveCount(32);
      await dialog.getByRole('textbox').fill('scenaria');
      await expect(dialog.getByRole('link')).toHaveCount(1);
      await dialog.getByRole('link').click();
      await expect(page).toHaveURL(/\/projects\/scenaria\/$/);
    }
    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test('built pages have valid links and omit retired UI and claims', async ({ page }) => {
    const pages = new Map<string, { ids: string[]; links: { href: string; target: string; rel: string[] }[] }>();
    for (const route of [...CANONICAL_ROUTES, '/404.html']) {
      const htmlPath = route === '/404.html' ? path.join(DIST_DIR, '404.html') : routeToDistHtmlPath(route);
      const html = fs.readFileSync(htmlPath, 'utf8');
      const { ids, links, copy } = await page.evaluate((markup) => {
        const document = new DOMParser().parseFromString(markup, 'text/html');
        document.querySelectorAll('script, style, template').forEach((element) => element.remove());
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const textNodes: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          textNodes.push(node.nodeValue ?? '');
        }
        return {
          ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
          links: [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map((link) => ({
            href: link.getAttribute('href')!.trim(),
            target: link.target,
            rel: [...link.relList],
          })),
          copy: [
            document.title,
            // Check both words split by inline markup and siblings with no source whitespace.
            document.body.textContent,
            textNodes.join(' '),
            ...[...document.querySelectorAll('meta[content]')].map((meta) => meta.getAttribute('content')),
          ].map((value) => value?.replace(/\s+/g, ' ').trim() ?? ''),
        };
      }, html);

      for (const text of copy) {
        expect(text, `Retired copy on ${route}`).not.toMatch(RETIRED_COPY);
      }
      expect(ids.filter((id) => RETIRED_IDS.includes(id)), `Retired controls on ${route}`).toEqual([]);
      pages.set(route, { ids, links });
    }

    const linkedRoutes = new Set<string>();
    for (const [route, { links }] of pages) {
      for (const { href, target: tab, rel } of links) {
        const message = `Link "${href}" on ${route}`;
        expect(href, message).not.toMatch(/^(?:#?$|javascript:)/i);
        const target = new URL(href, new URL(route, SITE_ORIGIN));
        if (target.origin !== SITE_ORIGIN) {
          if (target.protocol === 'http:' || target.protocol === 'https:') {
            expect(tab, message).toBe('_blank');
            expect(rel, message).toContain('noopener');
          }
          continue;
        }

        expect(href, message).toMatch(/^(?:[\/#]|https:\/\/)/);
        if (target.search) {
          expect(target.pathname, message).toBe('/');
          expect(target.hash, message).toBe('#index');
          expect(target.search, message).toMatch(/^\?domain=(platforms|devtools|games-math|craft)$/);
        }
        expect(target.pathname, message).not.toMatch(/^\/archive(?:\/|$)/);
        expect(target.pathname, message).toMatch(/\/$/);
        const targetPage = pages.get(target.pathname);
        expect(targetPage, message).toBeDefined();
        linkedRoutes.add(target.pathname);
        if (target.hash) {
          const fragment = decodeURIComponent(target.hash.slice(1));
          expect(fragment.toLowerCase(), message).not.toBe('catalog');
          expect(targetPage?.ids, message).toContain(fragment);
        }
      }
    }
    expect([...linkedRoutes].sort()).toEqual([...CANONICAL_ROUTES].sort());
  });

  test('built HTML SEO/OG tags, robots.txt, sitemap-index.xml, and sitemap-0.xml are complete and accurate', async ({
    request,
  }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const route of CANONICAL_ROUTES) {
      const htmlPath = routeToDistHtmlPath(route);
      expect(fs.existsSync(htmlPath), `Built HTML exists for ${route}`).toBe(true);
      const html = fs.readFileSync(htmlPath, 'utf8');

      expect(html, `No raw.githubusercontent.com in built HTML for ${route}`).not.toContain(
        'raw.githubusercontent.com',
      );

      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      expect(titleMatch?.[1]?.trim(), `Non-empty <title> on ${route}`).toBeTruthy();
      titles.add(titleMatch![1]!.trim());

      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/);
      expect(descMatch?.[1]?.trim().length, `Description length on ${route}`).toBeGreaterThan(30);
      descriptions.add(descMatch![1]!.trim());

      const expectedCanonical = `${SITE_ORIGIN}${route}`;
      expect(html, `Canonical link on ${route}`).toContain(
        `<link rel="canonical" href="${expectedCanonical}">`,
      );
      expect(html, `og:url on ${route}`).toContain(
        `<meta property="og:url" content="${expectedCanonical}">`,
      );

      const ogImageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
      const ogImageUrl = ogImageMatch?.[1];
      expect(ogImageUrl, `og:image present on ${route}`).toBeTruthy();
      expect(ogImageUrl, `og:image is absolute under ${SITE_ORIGIN} on ${route}`).toMatch(
        /^https:\/\/octadecimal\.com\/.+/,
      );
      expect(ogImageUrl).not.toContain('raw.githubusercontent.com');

      const ogAssetPathname = new URL(ogImageUrl!).pathname;
      const ogAssetDistPath = path.join(DIST_DIR, ogAssetPathname.replace(/^\/+/, ''));
      expect(
        fs.existsSync(ogAssetDistPath),
        `Local og:image file ${ogAssetPathname} exists in dist/`,
      ).toBe(true);

      const ogResponse = await request.get(ogAssetPathname);
      expect(ogResponse.status(), `Served og:image ${ogAssetPathname}`).toBe(200);
    }

    // All canonical routes have unique titles and descriptions
    expect(titles.size).toBe(CANONICAL_ROUTES.length);
    expect(descriptions.size).toBe(CANONICAL_ROUTES.length);

    // dist/robots.txt and served /robots.txt
    const robotsDistPath = path.join(DIST_DIR, 'robots.txt');
    expect(fs.existsSync(robotsDistPath)).toBe(true);
    const robotsText = fs.readFileSync(robotsDistPath, 'utf8');
    expect(robotsText).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);
    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);

    // dist/sitemap-index.xml and served /sitemap-index.xml
    const sitemapIndexPath = path.join(DIST_DIR, 'sitemap-index.xml');
    expect(fs.existsSync(sitemapIndexPath)).toBe(true);
    const sitemapIndexXml = fs.readFileSync(sitemapIndexPath, 'utf8');
    expect(sitemapIndexXml).toContain(`<loc>${SITE_ORIGIN}/sitemap-0.xml</loc>`);
    const sitemapIndexRes = await request.get('/sitemap-index.xml');
    expect(sitemapIndexRes.status()).toBe(200);

    // dist/sitemap-0.xml and served /sitemap-0.xml list all canonical routes and exclude /404 and /archive/
    const sitemapZeroPath = path.join(DIST_DIR, 'sitemap-0.xml');
    expect(fs.existsSync(sitemapZeroPath)).toBe(true);
    const sitemapZeroXml = fs.readFileSync(sitemapZeroPath, 'utf8');
    const locs = Array.from(sitemapZeroXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]!);

    const expectedLocs = CANONICAL_ROUTES.map((route) => `${SITE_ORIGIN}${route}`).sort();
    expect([...locs].sort()).toEqual(expectedLocs);
    expect(locs.some((loc) => loc.includes('/404'))).toBe(false);
    expect(locs.some((loc) => loc.includes('/archive'))).toBe(false);

    const sitemapZeroRes = await request.get('/sitemap-0.xml');
    expect(sitemapZeroRes.status()).toBe(200);

    // Retired routes rely on Cloudflare Pages redirects instead of static pages.
    expect(fs.existsSync(path.join(DIST_DIR, 'projects', 'scenerra', 'index.html'))).toBe(false);
    const redirectsPath = path.join(DIST_DIR, '_redirects');
    expect(fs.existsSync(redirectsPath)).toBe(true);
    const redirects = fs.readFileSync(redirectsPath);
    expect(redirects.equals(fs.readFileSync(path.join('public', '_redirects')))).toBe(true);
  });

  const viewports = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'phone', width: 390, height: 844 },
  ] as const;

  for (const theme of THEMES) {
    for (const { name, width, height } of viewports) {
      test(`${name} ${theme} keeps the header stable and the document within the viewport`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.setViewportSize({ width, height });

        await page.goto('/');
        if (theme === 'paper') await page.getByRole('button', { name: 'Switch theme' }).click();

        for (const route of [...CANONICAL_ROUTES, '/404.html']) {
          await page.goto(route);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));

          const header = page.getByRole('banner');
          const main = page.getByRole('main');
          const measure = () => page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            scrollY: window.scrollY,
          }));

          const initial = await measure();
          expect(initial.overflow, `${route} at the top`).toBe(0);
          const headerBefore = (await header.boundingBox())!;
          const mainBefore = (await main.boundingBox())!;
          const dossier = route.startsWith('/projects/');
          const controlGroups = [
            [header.getByRole('navigation', { name: 'Sections' }).getByRole('link'), 2],
            [header.getByRole('button', { name: 'Switch theme' }), 1],
            [header.getByRole('button', { name: 'Search projects' }), 1],
            [main.getByRole('tab'), dossierTabCount(route)],
            [main.locator('.zoom:visible'), dossier ? 1 : 0],
            [main.getByRole('group', { name: 'Filter by domain' }).getByRole('button'), route === '/' ? 5 : 0],
            [main.getByRole('navigation', { name: 'Adjacent projects' }).getByRole('link'), dossier ? 2 : 0],
            [main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link'), dossier ? 2 : 0],
            [main.locator('.nf-btn'), route === '/404.html' ? 2 : 0],
          ] as const;

          for (const [controls, count] of controlGroups) {
            await expect(controls, `Control count on ${route}`).toHaveCount(count);
            for (const control of await controls.all()) {
              await expect(control).toBeVisible();
              const box = (await control.boundingBox())!;
              const description = await control.getAttribute('aria-label') ?? await control.innerText();
              expect(box.width, `${route} ${description} width`).toBeGreaterThanOrEqual(44);
              expect(box.height, `${route} ${description} height`).toBeGreaterThanOrEqual(44);
            }
          }

          await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }));
          const scrolled = await measure();
          expect(scrolled.scrollY, `${route} scrolled`).toBeGreaterThan(0);
          expect(scrolled.overflow, `${route} after scrolling`).toBe(0);
          expect(await header.boundingBox(), `${route} sticky header`).toEqual(headerBefore);
          const mainAfter = (await main.boundingBox())!;
          expect(mainAfter.y + scrolled.scrollY, `${route} main document position`)
            .toBeCloseTo(mainBefore.y + initial.scrollY);
        }
      });
    }
  }
});

test('offers contact and résumé links without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    for (const route of ['/', '/about/', '/projects/emotiona/']) {
      await page.goto(route);
      await expect(page.getByRole('link', { name: 'dheyes@gmail.com', exact: true })).toHaveCount(0);
      await expect(page.locator('footer').getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', 'mailto:dheyes@gmail.com');
      await expect(page.getByRole('button', { name: 'Copy', exact: true })).toHaveCount(0);
      await expect(page.locator('footer').getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', 'https://www.dylanheyes.com');
    }
  } finally {
    await page.close();
  }
});
