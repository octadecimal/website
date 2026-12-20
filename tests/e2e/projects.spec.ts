import { expect, test, type Page } from '@playwright/test';

interface ProjectExpectation {
  slug: string;
  index: string;
  name: string;
  repo: string;
  mediaTabs: readonly string[];
  liveLabel?: string;
  hasLicense: boolean;
  prevSlug: string;
  nextSlug: string;
}

const SCREENSHOT_PROJECTS: readonly ProjectExpectation[] = [
  {
    slug: 'folkstead',
    index: '03',
    name: 'Folkstead',
    repo: 'folkstead/folkstead',
    mediaTabs: ['meetup.png', 'communities.png', 'dashboard.png'],
    liveLabel: 'folkstead.app',
    hasLicense: false,
    prevSlug: 'upshot',
    nextSlug: 'bloom',
  },
  {
    slug: 'upshot',
    index: '02',
    name: 'Upshot',
    repo: 'octadecimal/upshot',
    mediaTabs: ['atlas-project.png', 'atlas-board.png', 'atlas-insights.png'],
    liveLabel: 'upshot-plugin.com',
    hasLicense: false,
    prevSlug: 'emotiona',
    nextSlug: 'folkstead',
  },
  {
    slug: 'emotiona',
    index: '01',
    name: 'Emotiona',
    repo: 'octadecimal/emotiona',
    mediaTabs: ['overview.png', 'playback.png', 'tour.png'],
    liveLabel: 'emotiona.app',
    hasLicense: true,
    prevSlug: 'breeze',
    nextSlug: 'upshot',
  },
  {
    slug: 'ww-daybed',
    index: '08',
    name: 'Bay Window Daybed',
    repo: 'octadecimal/ww-daybed',
    mediaTabs: ['v4-finished.png', 'v4-framing.png', 'v4-cutlist.png'],
    hasLicense: false,
    prevSlug: 'mle',
    nextSlug: 'homespace',
  },
  {
    slug: 'bloom',
    index: '04',
    name: 'Bloom',
    repo: 'octadecimal/bloom',
    mediaTabs: ['studio-art.png', 'studio-math.png', 'runtime-play.png'],
    hasLicense: false,
    prevSlug: 'folkstead',
    nextSlug: 'medspread',
  },
  {
    slug: 'medspread',
    index: '05',
    name: 'Medspread',
    repo: 'octadecimal/medspread',
    mediaTabs: ['schedule.png', 'patients.png', 'medications.png'],
    liveLabel: 'medspread.io',
    hasLicense: false,
    prevSlug: 'bloom',
    nextSlug: 'virtue-crew',
  },
  {
    slug: 'homespace',
    index: '09',
    name: 'Homespace',
    repo: 'octadecimal/homespace',
    mediaTabs: ['client-hud.png', 'architecture.png', 'server-contracts.png'],
    hasLicense: false,
    prevSlug: 'ww-daybed',
    nextSlug: 'mesh',
  },
  {
    slug: 'mle',
    index: '07',
    name: 'MLE Platform',
    repo: 'octadecimal/mle',
    mediaTabs: ['eval-gates.png', 'feature-promote.png', 'workspace-routing.png'],
    hasLicense: false,
    prevSlug: 'virtue-crew',
    nextSlug: 'ww-daybed',
  },
];

const SCHEMATIC_PROJECTS: readonly ProjectExpectation[] = [];

const ALL_PROJECTS: readonly ProjectExpectation[] = [...SCREENSHOT_PROJECTS].sort((a, b) =>
  a.index.localeCompare(b.index),
);

function trackErrorsAndExternalImages(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const externalImageRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('request', (req) => {
    const url = req.url();
    if (
      url.includes('raw.githubusercontent.com') ||
      (req.resourceType() === 'image' && !url.startsWith('http://127.0.0.1:') && !url.startsWith('data:'))
    ) {
      externalImageRequests.push(url);
    }
  });

  return { consoleErrors, pageErrors, externalImageRequests };
}

test.describe('project dossier pages', () => {
  for (const project of SCREENSHOT_PROJECTS) {
    test(`screenshot-backed route /projects/${project.slug}/ renders optimized media tabs and accessible lightbox`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      const tracker = trackErrorsAndExternalImages(page);

      const response = await page.goto(`/projects/${project.slug}/`);
      expect(response?.status()).toBe(200);

      // Head SEO/OG metadata
      await expect(page).toHaveTitle(new RegExp(`^${project.name} —`));
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://octadecimal.com/projects/${project.slug}/`);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage).toMatch(/^https:\/\/octadecimal\.com\/_astro\/.+\.webp$/);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.trim().length).toBeGreaterThan(40);

      // Verify local og:image asset is actually served by built dist/
      const ogPath = new URL(ogImage!).pathname;
      const ogAssetResponse = await page.request.get(ogPath);
      expect(ogAssetResponse.status()).toBe(200);

      // Live URL button matches metadata
      const liveBtn = page.locator('.p-actions a.live');
      if (project.liveLabel) {
        await expect(liveBtn).toBeVisible();
        await expect(liveBtn).toContainText(project.liveLabel);
      } else {
        await expect(liveBtn).toHaveCount(0);
      }

      // Tabs: screenshots + architecture.svg
      const tabs = page.locator('[role="tablist"] [role="tab"]');
      await expect(tabs).toHaveCount(project.mediaTabs.length + 1);
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

      const zoomBtn = page.locator('#zoom-btn');
      await expect(zoomBtn).toBeVisible();
      await expect(page.locator('#media-tag')).toHaveText('screenshot');

      // Every screenshot tab renders an optimized local WebP image with naturalWidth > 0 and zoom button
      for (let i = 0; i < project.mediaTabs.length; i++) {
        const label = project.mediaTabs[i]!;
        const tab = page.locator(`#media-tab-${i}`);
        if (i > 0) {
          await tab.click();
        }
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(tab).toContainText(label);
        await expect(zoomBtn).toBeVisible();
        await expect(page.locator('#media-tag')).toHaveText('screenshot');

        const panel = page.locator(`#media-panel-${i}`);
        await expect(panel).toBeVisible();
        const img = panel.locator('img');
        await expect(img).toBeVisible();
        const imgStats = await img.evaluate((el: HTMLImageElement) => ({
          src: el.getAttribute('src') ?? '',
          srcset: el.getAttribute('srcset') ?? '',
          complete: el.complete,
          naturalWidth: el.naturalWidth,
        }));
        expect(imgStats.src).toMatch(/^\/_astro\/.+\.webp$/);
        expect(imgStats.srcset).toContain('.webp');
        expect(imgStats.complete).toBe(true);
        expect(imgStats.naturalWidth).toBeGreaterThan(0);
      }

      // Lightbox open from stage button + close via Esc restores focus to stage button
      const lastPanelIdx = project.mediaTabs.length - 1;
      const stageTrigger = page.locator(`#media-panel-${lastPanelIdx} [data-open-lightbox]`);
      const lightbox = page.locator('#lightbox');
      const lbClose = page.locator('#lb-close');

      await expect(lightbox).toBeHidden();
      await stageTrigger.click();
      await expect(lightbox).toBeVisible();
      await expect(lightbox).toHaveAttribute('role', 'dialog');
      await expect(lightbox).toHaveAttribute('aria-modal', 'true');
      await expect(page.locator('#lb-title')).toHaveText(
        `${project.repo} / ${project.mediaTabs[lastPanelIdx]}`,
      );
      await expect(lbClose).toBeFocused();

      const lbImg = page.locator('#lb-img');
      await expect(lbImg).toBeVisible();
      await expect
        .poll(async () => lbImg.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);

      await page.keyboard.press('Escape');
      await expect(lightbox).toBeHidden();
      await expect(stageTrigger).toBeFocused();

      // Lightbox open from header zoom button + close via close button restores focus to zoom button
      await zoomBtn.click();
      await expect(lightbox).toBeVisible();
      await expect(lbClose).toBeFocused();
      await lbClose.click();
      await expect(lightbox).toBeHidden();
      await expect(zoomBtn).toBeFocused();

      // Lightbox open + backdrop click closes and restores focus
      await zoomBtn.click();
      await expect(lightbox).toBeVisible();
      await lightbox.click({ position: { x: 4, y: 4 } });
      await expect(lightbox).toBeHidden();
      await expect(zoomBtn).toBeFocused();

      // Keyboard navigation across media tabs (ArrowRight / End / Home)
      const firstTab = page.locator('#media-tab-0');
      await firstTab.click();
      await firstTab.focus();
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#media-tab-1')).toBeFocused();
      await expect(page.locator('#media-tab-1')).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('End');
      await expect(page.locator('#media-tab-arch')).toBeFocused();
      await expect(zoomBtn).toBeHidden();
      await page.keyboard.press('Home');
      await expect(firstTab).toBeFocused();
      await expect(zoomBtn).toBeVisible();

      // Switching to architecture.svg hides zoom trigger and renders inline vector schematic with no zoom button
      const archTab = page.locator('#media-tab-arch');
      await archTab.click();
      await expect(archTab).toHaveAttribute('aria-selected', 'true');
      await expect(zoomBtn).toBeHidden();
      await expect(page.locator('#media-tag')).toHaveText('vector');
      const archPanel = page.locator('#media-panel-arch');
      await expect(archPanel).toBeVisible();
      await expect(archPanel.locator('svg.media-svg')).toBeVisible();
      await expect(archPanel.locator('[data-open-lightbox]')).toHaveCount(0);

      expect(tracker.externalImageRequests).toEqual([]);
      expect(tracker.consoleErrors).toEqual([]);
      expect(tracker.pageErrors).toEqual([]);
    });
  }

  for (const project of SCHEMATIC_PROJECTS) {
    test(`schematic-only route /projects/${project.slug}/ defaults to architecture.svg with no zoom trigger or empty screenshot`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      const tracker = trackErrorsAndExternalImages(page);

      const response = await page.goto(`/projects/${project.slug}/`);
      expect(response?.status()).toBe(200);

      // Head SEO/OG metadata falls back to /og-default.png
      await expect(page).toHaveTitle(new RegExp(`^${project.name} —`));
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(`https://octadecimal.com/projects/${project.slug}/`);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage).toBe('https://octadecimal.com/og-default.png');

      // Single architecture.svg tab selected by default, inline SVG rendered directly
      const tabs = page.locator('[role="tablist"] [role="tab"]');
      await expect(tabs).toHaveCount(1);
      await expect(tabs.first()).toHaveText('architecture.svg');
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

      const archSvg = page.locator('#media-panel-arch svg.media-svg');
      await expect(archSvg).toBeVisible();
      await expect(page.locator('#media-tag')).toHaveText('vector');

      // Zero zoom triggers, zero lightbox, zero raster workbench images
      await expect(page.locator('#zoom-btn')).toHaveCount(0);
      await expect(page.locator('[data-open-lightbox]')).toHaveCount(0);
      await expect(page.locator('#lightbox')).toHaveCount(0);
      await expect(page.locator('[data-media-viewer] img')).toHaveCount(0);

      expect(tracker.externalImageRequests).toEqual([]);
      expect(tracker.consoleErrors).toEqual([]);
      expect(tracker.pageErrors).toEqual([]);
    });
  }

  for (const project of ALL_PROJECTS) {
    test(`route /projects/${project.slug}/ supports git clone feedback, spec rail, cyclic pager, sticky header, and mobile stacking`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      const tracker = trackErrorsAndExternalImages(page);

      await page.goto(`/projects/${project.slug}/`);

      // Crumb bar & title row
      await expect(page.locator('.crumb-bar a')).toHaveAttribute('href', '/');
      await expect(page.locator('.crumb-bar .d-cmd')).toContainText(
        `cat projects/${project.slug}/README.md`,
      );
      await expect(page.locator('#hero-name')).toHaveText(project.name);
      await expect(page.locator('.p-kicker')).toContainText(`${project.index} / 30`);

      // 2-column body content + spec rail
      await expect(page.locator('.layers li')).toHaveCount(3);
      await expect(page.locator('.highlights li')).toHaveCount(3);
      await expect(page.locator('.spec-dl')).toContainText(project.repo);
      if (project.hasLicense) {
        await expect(page.locator('.spec-dl dt', { hasText: 'license' })).toHaveCount(1);
      } else {
        await expect(page.locator('.spec-dl dt', { hasText: 'license' })).toHaveCount(0);
      }

      // $ git clone copy feedback works safely even when navigator.clipboard.writeText rejects
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: () => Promise.reject(new Error('Clipboard denied')),
          },
        });
      });

      const cloneBtn = page.locator('#copy-clone');
      await expect(cloneBtn).toHaveText('$ git clone');
      await cloneBtn.click();
      await expect(cloneBtn).toHaveText('✓ copied git clone');

      // Cyclic prev/next pager links use trailing slashes
      const prevLink = page.locator('.p-pager a').first();
      const nextLink = page.locator('.p-pager a.next');
      await expect(prevLink).toHaveAttribute('href', `/projects/${project.prevSlug}/`);
      await expect(nextLink).toHaveAttribute('href', `/projects/${project.nextSlug}/`);

      const header = page.locator('.hdr');
      await expect(header.locator('[aria-current]')).toHaveText('Work');

      const beforeScroll = await page.evaluate(() => {
        const hero = document.getElementById('hero-name')!;
        const main = document.querySelector('main')!;
        return {
          heroBottom: Math.round(hero.getBoundingClientRect().bottom + window.scrollY),
          mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(beforeScroll.overflowX).toBeLessThanOrEqual(0);

      await page.evaluate((y) => window.scrollTo(0, y), beforeScroll.heroBottom + 80);
      expect((await header.boundingBox())?.y).toBe(0);

      const afterScroll = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        return {
          mainDocTop: Math.round(main.getBoundingClientRect().top + window.scrollY),
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(afterScroll.mainDocTop).toBe(beforeScroll.mainDocTop);
      expect(afterScroll.overflowX).toBeLessThanOrEqual(0);

      // Mobile stacking at 390x844: single column, static spec rail, >= 44px tap targets, sticky header, zero horizontal overflow
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => window.scrollTo(0, 0));

      const mobileLayout = await page.evaluate(() => {
        const mainCol = document.querySelector('.a-main')!.getBoundingClientRect();
        const rail = document.querySelector('.a-rail')!;
        const railRect = rail.getBoundingClientRect();
        const railPos = window.getComputedStyle(rail).position;
        const heroBottom = Math.round(
          document.getElementById('hero-name')!.getBoundingClientRect().bottom + window.scrollY,
        );
        const minTapHeight = Math.min(
          ...Array.from(
            document.querySelectorAll('.crumb-bar a, .p-actions .btn, .media-tab, .p-pager a'),
          ).map((el) => Math.round(el.getBoundingClientRect().height)),
        );
        return {
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          railBelowMain: railRect.top >= mainCol.bottom - 1,
          railPos,
          heroBottom,
          minTapHeight,
        };
      });
      expect(mobileLayout.overflowX).toBeLessThanOrEqual(0);
      expect(mobileLayout.railBelowMain).toBe(true);
      expect(mobileLayout.railPos).toBe('static');
      expect(mobileLayout.minTapHeight).toBeGreaterThanOrEqual(44);

      await page.evaluate((y) => window.scrollTo(0, y), mobileLayout.heroBottom + 80);
      expect((await header.boundingBox())?.y).toBe(0);
      const mobileStuckOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(mobileStuckOverflow).toBeLessThanOrEqual(0);

      expect(tracker.externalImageRequests).toEqual([]);
      expect(tracker.consoleErrors).toEqual([]);
      expect(tracker.pageErrors).toEqual([]);
    });
  }

  test('suppresses raw IP links and ignores shortcuts in the lightbox', async ({ page }) => {
    await page.goto('/projects/quietly/');
    await expect(page.locator('.p-actions .live')).toHaveCount(0);
    await page.locator('#zoom-btn').click();
    await page.keyboard.press('Control+k');
    await expect(page.locator('#pal')).not.toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('/');
    await expect(page.locator('#pal')).toBeVisible();
  });

  test('cyclic prev/next pager navigates across boundaries', async ({ page }) => {
    await page.goto('/projects/emotiona/');
    await page.locator('.p-pager a').first().click();
    await expect(page).toHaveURL(/\/projects\/breeze\/$/);
    await expect(page.locator('#hero-name')).toHaveText('Breeze');

    await page.locator('.p-pager a.next').click();
    await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
    await expect(page.locator('#hero-name')).toHaveText('Emotiona');
  });
});
