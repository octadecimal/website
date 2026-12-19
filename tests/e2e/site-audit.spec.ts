import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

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
] as const;

const DIST_DIR = path.resolve(process.cwd(), 'dist');

function routeToDistHtmlPath(route: string): string {
  const clean = route.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
}

function attachTrackers(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const rawGithubRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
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

test.describe('site-wide 10-route integration audit', () => {
  test('all 10 canonical routes return 200 with zero errors, trailing-slash internal links, zero /archive/ links, loaded images, and zero raw.githubusercontent.com requests', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const tracker = attachTrackers(page);
    const checkedInternalPaths = new Set<string>();

    for (const route of CANONICAL_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);

      // Verify all internal links follow the trailing-slash canonical convention and resolve 200
      const internalHrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href') ?? '')
          .filter(
            (href) =>
              href.length > 0 &&
              !href.startsWith('#') &&
              !href.startsWith('mailto:') &&
              !href.startsWith('http://') &&
              !href.startsWith('https://'),
          ),
      );

      for (const href of internalHrefs) {
        expect(href, `Internal link "${href}" on ${route} must start with /`).toMatch(/^\//);
        expect(href, `Internal link "${href}" on ${route} must not use legacy query params`).not.toContain(
          '?',
        );
        expect(href, `Retired /archive/ link found on ${route}`).not.toMatch(/^\/archive(?:\/|$)/);
        const pathWithoutHash = href.split('#')[0] ?? href;
        expect(
          pathWithoutHash.endsWith('/'),
          `Internal link "${href}" on ${route} must use trailing slash`,
        ).toBe(true);

        if (!checkedInternalPaths.has(pathWithoutHash)) {
          checkedInternalPaths.add(pathWithoutHash);
          const linkResponse = await page.request.get(pathWithoutHash);
          expect(
            linkResponse.status(),
            `Internal link target ${pathWithoutHash} referenced from ${route}`,
          ).toBe(200);
        }
      }

      // Verify every <img> loads cleanly with local src (zero raw.githubusercontent.com)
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
        expect(img.complete, `Image "${img.src}" on ${route} must complete loading`).toBe(true);
        expect(
          img.naturalWidth,
          `Image "${img.src}" on ${route} must have naturalWidth > 0`,
        ).toBeGreaterThan(0);
      }
    }

    expect(checkedInternalPaths.size).toBeGreaterThanOrEqual(CANONICAL_ROUTES.length);
    expect(tracker.rawGithubRequests).toEqual([]);
    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test('404 page (dist/404.html and unknown routes) renders terminal not-found page with recovery links and zero errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    expect(fs.existsSync(path.join(DIST_DIR, '404.html'))).toBe(true);

    // Unknown trailing-slash route serves the custom 404.html with HTTP 404 status
    const missingRes = await page.goto('/nonexistent-route/', { waitUntil: 'networkidle' });
    expect(missingRes?.status()).toBe(404);
    await expect(page.locator('#hero-name')).toContainText('Route not found');
    await expect(page.locator('.nf-code')).toContainText('404');

    // Direct /404.html renders cleanly with zero console/page errors
    const tracker = attachTrackers(page);
    const directRes = await page.goto('/404.html', { waitUntil: 'networkidle' });
    expect(directRes?.status()).toBe(200);
    await expect(page.locator('#hero-name')).toContainText('Route not found');

    const homeLink = page.locator('main a[href="/"]').first();
    await expect(homeLink).toBeVisible();
    await expect(page.locator('main a[href="/#catalog"]').first()).toBeVisible();
    await expect(page.locator('main a[href="/about/"]').first()).toBeVisible();
    await expect(page.locator('a[href*="/archive"]')).toHaveCount(0);

    // Quick return link navigates back to /
    await homeLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#hero-name')).toHaveText('Dylan Heyes');

    expect(tracker.rawGithubRequests).toEqual([]);
    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test('persists theme across multi-page navigation and reload without FOUC', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const tracker = attachTrackers(page);

    // Record the earliest observed data-theme on every document load to detect FOUC
    await page.addInitScript(() => {
      const record = () => {
        (window as unknown as Record<string, unknown>)['__earlyTheme'] =
          document.documentElement.dataset['theme'] ?? null;
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', record, { once: true });
      } else {
        record();
      }
    });

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'phosphor');

    // Switch to slate via button, then paper via button
    await page.locator('#site-theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'slate');
    await page.locator('#site-theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#site-theme .t-lbl')).toHaveText('paper');

    // Navigate / -> /projects/emotiona/ -> /projects/homespace/ -> /projects/mle/ -> /about/ -> reload
    await page.locator('#rows a[href="/projects/emotiona/"]').click();
    await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['__earlyTheme'])).toBe(
      'paper',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#site-theme .t-lbl')).toHaveText('paper');

    await page.goto('/projects/homespace/');
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['__earlyTheme'])).toBe(
      'paper',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');

    await page.locator('.p-pager a.next').click();
    await expect(page).toHaveURL(/\/projects\/mle\/$/);
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['__earlyTheme'])).toBe(
      'paper',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#site-theme .t-lbl')).toHaveText('paper');

    await page.locator('header nav a[href="/about/"]').click();
    await expect(page).toHaveURL(/\/about\/$/);
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['__earlyTheme'])).toBe(
      'paper',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#site-theme .t-lbl')).toHaveText('paper');

    await page.reload();
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['__earlyTheme'])).toBe(
      'paper',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#site-theme .t-lbl')).toHaveText('paper');

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test('/ command bar supports navigation and inline feedback across routes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const tracker = attachTrackers(page);

    async function runCommand(cmd: string) {
      await page.keyboard.press('/');
      const input = page.locator('#cmd');
      await expect(input).toBeFocused();
      await input.fill(cmd);
      await input.press('Enter');
    }

    await page.goto('/');

    // Direct project slug navigation: emotiona
    await runCommand('emotiona');
    await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
    await expect(page.locator('#hero-name')).toHaveText('Emotiona');

    // cat mle navigation from a project page
    await runCommand('cat mle');
    await expect(page).toHaveURL(/\/projects\/mle\/$/);
    await expect(page.locator('#hero-name')).toHaveText('MLE Platform');

    // open chisel (catalog tail repo) calls window.open with the GitHub URL and prints inline feedback
    await page.evaluate(() => {
      const opened: Array<{ url: string; target?: string; features?: string }> = [];
      (window as unknown as Record<string, unknown>)['__openedUrls'] = opened;
      window.open = ((url?: string | URL, target?: string, features?: string) => {
        opened.push({ url: String(url ?? ''), target, features });
        return null;
      }) as typeof window.open;
    });
    await runCommand('open chisel');
    const openedUrls = await page.evaluate(
      () =>
        (window as unknown as Record<string, Array<{ url: string; target?: string }>>)[
          '__openedUrls'
        ],
    );
    expect(openedUrls).toEqual([
      {
        url: 'https://github.com/octadecimal/chisel',
        target: '_blank',
        features: 'noopener,noreferrer',
      },
    ]);
    await expect(page.locator('#cmd-status')).toContainText('https://github.com/octadecimal/chisel');

    // ls inline feedback lists all 8 featured projects + catalog count
    await runCommand('ls');
    await expect(page.locator('#cmd-status')).toContainText('+14 in catalog');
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
      await expect(page.locator('#cmd-status')).toContainText(slug);
    }

    // catalog command navigates to /#catalog
    await runCommand('catalog');
    await expect(page).toHaveURL(/\/#catalog$/);
    await expect(page.locator('#catalog-heading')).toHaveText('Full project catalog');

    // about command
    await runCommand('about');
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.locator('#hero-name')).toHaveText('Dylan Heyes');

    // legacy archive command redirects cleanly to /#catalog
    await runCommand('archive');
    await expect(page).toHaveURL(/\/#catalog$/);
    await expect(page.locator('#catalog-heading')).toHaveText('Full project catalog');

    // theme paper + help + invalid command inline feedback
    await runCommand('theme paper');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('#cmd-status')).toContainText('paper');

    await runCommand('help');
    await expect(page.locator('#cmd-status')).toContainText('commands:');
    await expect(page.locator('#cmd-status')).toContainText('catalog');
    await expect(page.locator('#cmd-status')).toHaveAttribute('data-kind', 'info');

    await runCommand('definitely-not-a-command');
    await expect(page.locator('#cmd-status')).toContainText('command not found');
    await expect(page.locator('#cmd-status')).toHaveAttribute('data-kind', 'error');

    // home command returns to /
    await runCommand('home');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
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

    // All 9 canonical routes have unique titles and descriptions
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

    // dist/sitemap-0.xml and served /sitemap-0.xml list all 10 canonical routes and exclude /404 and /archive/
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

    // dist/_redirects maps retired /archive routes cleanly to /#catalog
    const redirectsPath = path.join(DIST_DIR, '_redirects');
    expect(fs.existsSync(redirectsPath)).toBe(true);
    const redirectsText = fs.readFileSync(redirectsPath, 'utf8');
    expect(redirectsText).toContain('/archive /#catalog 301');
    expect(redirectsText).toContain('/archive/ /#catalog 301');
  });

  test('desktop and mobile viewports have zero horizontal overflow and >= 44px tap targets across all routes', async ({
    page,
  }) => {
    const viewports = [
      { name: 'desktop', width: 1280, height: 800 },
      { name: 'mobile', width: 390, height: 844 },
    ] as const;

    const routesToCheck = [...CANONICAL_ROUTES, '/404.html'] as const;

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of routesToCheck) {
        await page.goto(route, { waitUntil: 'networkidle' });

        const metrics = await page.evaluate(() => {
          const overflowX =
            document.documentElement.scrollWidth - document.documentElement.clientWidth;

          const collectBoxes = (selector: string) =>
            Array.from(document.querySelectorAll(selector))
              .filter((el) => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden';
              })
              .map((el) => {
                const rect = el.getBoundingClientRect();
                return {
                  text: (el.textContent ?? '').trim().slice(0, 32),
                  width: Math.round(rect.width),
                  height: Math.round(rect.height),
                };
              });

          const hero = document.getElementById('hero-name');
          const heroBottom = hero
            ? Math.round(hero.getBoundingClientRect().bottom + window.scrollY)
            : null;

          return {
            overflowX,
            heroBottom,
            navLinks: collectBoxes('header nav a'),
            themeButtons: collectBoxes('#site-theme'),
            filterAndTabControls: collectBoxes('.filter-btn, .media-tab, #zoom-btn, .nf-btn'),
          };
        });

        expect(metrics.navLinks.length, `Primary nav links present on ${route}`).toBe(2);
        expect(metrics.themeButtons.length, `Theme button present on ${route}`).toBe(1);

        expect(
          metrics.overflowX,
          `Horizontal overflow on ${route} at ${vp.name} (${vp.width}x${vp.height})`,
        ).toBeLessThanOrEqual(0);

        for (const nav of metrics.navLinks) {
          expect(
            nav.height,
            `Nav link "${nav.text}" height on ${route} at ${vp.name}`,
          ).toBeGreaterThanOrEqual(44);
          expect(
            nav.width,
            `Nav link "${nav.text}" width on ${route} at ${vp.name}`,
          ).toBeGreaterThanOrEqual(44);
        }

        for (const btn of metrics.themeButtons) {
          expect(btn.height, `Theme toggle height on ${route} at ${vp.name}`).toBeGreaterThanOrEqual(
            44,
          );
          expect(btn.width, `Theme toggle width on ${route} at ${vp.name}`).toBeGreaterThanOrEqual(
            44,
          );
        }

        for (const ctrl of metrics.filterAndTabControls) {
          expect(
            ctrl.height,
            `Control "${ctrl.text}" height on ${route} at ${vp.name}`,
          ).toBeGreaterThanOrEqual(44);
          expect(
            ctrl.width,
            `Control "${ctrl.text}" width on ${route} at ${vp.name}`,
          ).toBeGreaterThanOrEqual(44);
        }

        // Scroll past #hero-name and verify stuck header state has zero overflow and >= 44px nav/theme targets
        if (metrics.heroBottom !== null) {
          await page.evaluate((y) => window.scrollTo(0, y), metrics.heroBottom + 80);
          const stuckMetrics = await page.evaluate(() => {
            const overflowX =
              document.documentElement.scrollWidth - document.documentElement.clientWidth;
            const navLinks = Array.from(document.querySelectorAll('header nav a')).map((el) => {
              const rect = el.getBoundingClientRect();
              return {
                text: (el.textContent ?? '').trim(),
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              };
            });
            const themeRect = document.getElementById('site-theme')!.getBoundingClientRect();
            return {
              overflowX,
              navLinks,
              themeWidth: Math.round(themeRect.width),
              themeHeight: Math.round(themeRect.height),
            };
          });

          expect(
            stuckMetrics.overflowX,
            `Stuck-header horizontal overflow on ${route} at ${vp.name}`,
          ).toBeLessThanOrEqual(0);
          expect(stuckMetrics.themeHeight).toBeGreaterThanOrEqual(44);
          expect(stuckMetrics.themeWidth).toBeGreaterThanOrEqual(44);
          for (const nav of stuckMetrics.navLinks) {
            expect(
              nav.height,
              `Stuck nav "${nav.text}" height on ${route} at ${vp.name}`,
            ).toBeGreaterThanOrEqual(44);
            expect(
              nav.width,
              `Stuck nav "${nav.text}" width on ${route} at ${vp.name}`,
            ).toBeGreaterThanOrEqual(44);
          }
        }
      }
    }
  });

  test('shares consistent terminal .d-rows styling between featured #rows and #catalog-rows on /', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const { featuredRow, catalogRow } = await page.evaluate(() => {
      const sample = (selector: string) => {
        const list = document.querySelector(selector);
        const link = list?.querySelector('li:nth-child(2) a');
        const idx = link?.querySelector('.idx');
        const name = link?.querySelector('.n');
        const desc = link?.querySelector('.d');
        if (!list || !link || !idx || !name || !desc) {
          return null;
        }
        const linkStyle = window.getComputedStyle(link);
        const idxStyle = window.getComputedStyle(idx);
        const nameStyle = window.getComputedStyle(name);
        const descStyle = window.getComputedStyle(desc);
        return {
          display: linkStyle.display,
          borderBottomColor: linkStyle.borderBottomColor,
          paddingTop: linkStyle.paddingTop,
          paddingBottom: linkStyle.paddingBottom,
          idxFontSize: idxStyle.fontSize,
          idxColor: idxStyle.color,
          nameFontSize: nameStyle.fontSize,
          nameFontWeight: nameStyle.fontWeight,
          nameColor: nameStyle.color,
          descFontSize: descStyle.fontSize,
          descColor: descStyle.color,
        };
      };

      return {
        featuredRow: sample('ul#rows.d-rows'),
        catalogRow: sample('ul#catalog-rows.d-rows'),
      };
    });

    expect(featuredRow).not.toBeNull();
    expect(catalogRow).not.toBeNull();
    expect(catalogRow).toEqual(featuredRow);
  });
});
