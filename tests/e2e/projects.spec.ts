import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { ProjectFrontmatter } from '../../src/lib/project-schema';

const slugs = [
  'emotiona',
  'upshot',
  'folkstead',
  'bloom',
  'medspread',
  'virtue-crew',
  'mle',
  'ww-daybed',
  'homespace',
  'mesh',
  'quietly',
  'spacer',
  'storm',
  'bloom-unity',
  'o8',
  'slotr',
  'longlost-unity',
  'chisel',
  'rust-slotsim',
  'cs-genetic-reelstrips',
  'octane-core',
  'hx-neato-core',
  'alchemical',
  'unity-terrain-gen',
  'voyage',
  'nodebend',
  'curvebend',
  'neuralsense',
  'tilebreeze',
  'breeze',
];

function source(slug: string): ProjectFrontmatter {
  const markdown = readFileSync(`src/content/projects/${slug}.md`, 'utf8');
  return parse(markdown.split(/^---\s*$/m)[1]!);
}

const command = 'git clone https://github.com/octadecimal/upshot.git';

test('denied copy offers a selected manual command without announcing success', async ({
  page,
}) => {
  await page.goto('/projects/upshot/');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Denied')) },
    });
    document.execCommand = () => false;
  });
  const button = page.locator('#copy-clone');
  await button.click();
  await expect(button).not.toContainText('copied');
  const manual = page.getByRole('textbox', { name: 'Clone command' });
  await expect(manual).toHaveValue(command);
  await expect(manual).toBeFocused();
  expect(
    await manual.evaluate((input: HTMLInputElement) => input.selectionEnd! - input.selectionStart!),
  ).toBe(command.length);
  await expect(page.locator('#copy-clone-status')).toContainText('Copy manually');
});

test('Upshot gallery synchronizes captions, tab focus and the layer diagram', async ({ page }) => {
  await page.goto('/projects/upshot/');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveText(['atlas-project', 'atlas-board', 'atlas-insights', 'architecture']);
  await tabs.first().focus();
  for (const [key, index] of [
    ['ArrowRight', 1],
    ['ArrowRight', 2],
    ['End', 3],
    ['Home', 0],
    ['ArrowLeft', 3],
    ['ArrowRight', 0],
  ] as const) {
    await page.keyboard.press(key);
    await expect(tabs.nth(index)).toBeFocused();
    await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveAttribute(
      'id',
      (await tabs.nth(index).getAttribute('aria-controls'))!,
    );
    await expect(page.locator('#media-count')).toHaveText(`${index + 1} / 4`);
    await expect(page.locator('#media-caption')).toHaveText(
      source('upshot').media[index]?.caption ?? 'Three-layer architecture schematic.',
    );
    if (index === 3) {
      await expect(page.getByRole('tabpanel').locator('svg')).toBeVisible();
      await expect(page.getByRole('tabpanel').getByRole('button')).toHaveCount(0);
      for (const layer of source('upshot').layers) {
        await expect(page.getByRole('tabpanel')).toContainText(layer.name);
        await expect(page.getByRole('tabpanel')).toContainText(layer.detail);
      }
    }
  }
});

test('copies the actual repository command, announces success and resets', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/projects/upshot/');
  const button = page.getByRole('button', { name: 'Copy clone command' });
  await button.click();
  await expect(page.locator('#copy-clone')).toHaveText('✓ copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(command);
  await expect(page.locator('#copy-clone-status')).toHaveText('Clone command copied');
  await expect(button).toBeVisible();
  await expect(page.locator('#copy-clone-status')).toBeEmpty();
});

test('fallback copy succeeds when the clipboard API is unavailable', async ({ page }) => {
  await page.goto('/projects/folkstead/');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.addEventListener('copy', () => {
      document.body.dataset['copied'] = window.getSelection()?.toString();
    });
  });
  await page.locator('#copy-clone').click();
  await expect(page.locator('#copy-clone')).toHaveText('✓ copied');
  await expect(page.locator('body')).toHaveAttribute(
    'data-copied',
    'git clone https://github.com/folkstead/folkstead.git',
  );
  await expect(page.locator('#clone-command')).toBeHidden();
  await expect(page.locator('#copy-clone')).toBeFocused();
});

test('keyboard zoom isolates search and theme shortcuts and restores focus on every exit', async ({
  page,
}) => {
  await page.goto('/projects/upshot/');
  await page.getByRole('tab', { name: 'atlas-insights.png' }).click();
  const trigger = page.getByRole('button', { name: 'Zoom atlas-insights.png' });
  const dialog = page.locator('#lightbox');
  const close = dialog.getByRole('button', { name: 'Close' });
  const theme = await page.locator('html').getAttribute('data-theme');
  for (const exit of ['escape', 'backdrop', 'close']) {
    if (exit === 'escape') await trigger.press('Enter');
    else await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('octadecimal/upshot / atlas-insights.png');
    await expect(dialog).toHaveAccessibleDescription(source('upshot').media[2]!.caption);
    await expect(close).toBeFocused();
    await dialog.locator('img').evaluate((img: HTMLImageElement) => img.decode());
    for (const key of ['Control+k', '/', 't']) await page.keyboard.press(key);
    await expect(page.locator('#pal')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
    if (exit === 'escape') await page.keyboard.press('Escape');
    else if (exit === 'backdrop') await page.mouse.click(3, 3);
    else await close.click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
  await page.keyboard.press('/');
  await expect(page.locator('#pal')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

for (const [index, slug] of slugs.entries()) {
  test(`${slug} presents its dossier, gallery and exact cyclic destinations`, async ({ page }) => {
    const project = source(slug);
    const prev = slugs[(index + 29) % 30]!;
    const next = slugs[(index + 1) % 30]!;
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('request', (req) => {
      if (req.resourceType() === 'image' && !req.url().startsWith('http://127.0.0.1:'))
        errors.push(req.url());
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    const path = `/projects/${slug}/`;
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(project.name);
    expect(await page.title()).toContain(`${project.name} —`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://octadecimal.com' + path,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      project.summary,
    );
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toMatch(/^https:\/\/octadecimal\.com\/_astro\/.+\.webp$/);
    expect((await page.request.get(new URL(og!).pathname)).status()).toBe(200);

    await expect(page.locator('.path a')).toHaveAttribute('href', '/');
    await expect(page.locator('.path b')).toHaveText(project.name);
    await expect(page.locator('.pgr span')).toHaveText(
      `${String(index + 1).padStart(2, '0')} / 30`,
    );
    await expect(
      page.getByRole('link', { name: `Previous: ${source(prev).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${prev}/`);
    await expect(
      page.getByRole('link', { name: `Next: ${source(next).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('.next a')).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('.next .label')).toHaveText(
      `Next project · ${source(next).index} / 30`,
    );
    await expect(page.locator('.next p')).toHaveText(source(next).homeTagline);
    await expect(page.locator('.tag')).toHaveText(project.tagline);
    await expect(page.locator('.facts dt')).toHaveText(['Status', 'Year', 'Domain', 'Repository']);
    await expect(page.locator('.facts dd')).toHaveText([
      project.status,
      project.year,
      project.category,
      project.repo,
    ]);
    await expect(page.locator('.prose')).toHaveText(project.summary);
    await expect(page.locator('.layers b')).toHaveText(project.layers.map((l) => l.name));
    await expect(page.locator('.hi li')).toHaveText(project.highlights);
    await expect(page.locator('.llist span')).toHaveText(
      project.languages.map((l) => l.percent + '%'),
    );
    await expect(page.locator('.chips li')).toHaveText(project.stack);
    if (project.license) await expect(page.locator('.rail')).toContainText(project.license);
    const live = slug === 'quietly' ? undefined : project.liveUrl;
    const links = [live, project.githubUrl, project.demoUrl, project.archiveUrl].filter(Boolean);
    expect(
      await page.locator('.rlinks a').evaluateAll((a) => a.map((l) => l.getAttribute('href'))),
    ).toEqual(links);
    await expect(page.locator('.pacts .solid')).toHaveAttribute('href', live ?? project.githubUrl);
    await expect(page.locator('.pacts a', { hasText: 'GitHub' })).toHaveAttribute(
      'href',
      project.githubUrl,
    );
    await expect(page.locator('.pacts a', { hasText: 'Visit' })).toHaveCount(live ? 1 : 0);
    await expect(page.locator('.pstage .chrome:visible span')).toHaveText(
      live ? new URL(live).hostname.replace(/^www\./, '') : 'github.com/' + project.repo,
    );
    expect(
      await page
        .locator('a[href^="http"]')
        .evaluateAll((links: HTMLAnchorElement[]) =>
          links.some((link) => /^(\d+\.|\[)/.test(link.hostname)),
        ),
    ).toBe(false);
    await expect(page.locator('.rail')).toHaveCSS('position', 'sticky');
    await expect(page.locator('.hdr [aria-current]')).toHaveText('Work');
    const top = await page.locator('main').evaluate((el) => el.getBoundingClientRect().top);
    await expect(page.getByRole('tab')).toHaveCount(4);
    await expect(page.locator('.thumbs img')).toHaveCount(3);
    await expect(page.locator('.thumbs button[aria-selected=false]')).toHaveCount(3);
    for (const [i, item] of project.media.entries()) {
      const tab = page.getByRole('tab', { name: item.label, exact: true });
      if (i > 0) await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#media-count')).toHaveText(`${i + 1} / 4`);
      await expect(page.locator('#media-caption')).toHaveText(item.caption);
      const img = page.getByRole('tabpanel').locator('img');
      await expect(img).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
      await expect(img).toHaveAttribute('srcset', /\.webp/);
      await img.evaluate((img: HTMLImageElement) => img.decode());
      await expect(
        page.getByRole('button', { name: `Zoom ${item.label}`, exact: true }),
      ).toBeVisible();
    }
    await page.getByRole('tab', { name: 'architecture.svg' }).click();
    await expect(page.getByRole('tabpanel').locator('svg.media-svg')).toBeVisible();
    await expect(page.locator('.zoom:visible')).toHaveCount(0);
    expect(
      await page.locator('main').evaluate((el) => el.getBoundingClientRect().top + scrollY),
    ).toBeCloseTo(top);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.rail')).toHaveCSS('position', 'static');
    expect(
      await page.evaluate(
        () =>
          document.querySelector('.rail')!.getBoundingClientRect().top >=
          document.querySelector('.pmain')!.getBoundingClientRect().bottom,
      ),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(
      await page.locator('.schem').evaluate((el) => el.scrollHeight - el.clientHeight),
    ).toBeLessThanOrEqual(1);
    expect(await page.locator('.pstage').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(
      await page.locator('.path a').evaluate((el) => {
        const text = document.createRange();
        text.selectNodeContents(el);
        return text.getClientRects().length;
      }),
    ).toBe(1);
    expect(
      await page
        .locator('.path a, .pgr a, .pacts .btn, .thumbs button, .rlinks a')
        .evaluateAll((els) =>
          els.every(
            (el) =>
              Math.min(el.getBoundingClientRect().height, el.getBoundingClientRect().width) >= 44,
          ),
        ),
    ).toBe(true);
    await page.locator('.next').scrollIntoViewIfNeeded();
    expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(
      await page.locator('main img').evaluateAll(async (imgs: HTMLImageElement[]) =>
        Promise.all(
          imgs.map(async (img) => {
            img.loading = 'eager';
            await img.decode();
            return img.naturalWidth > 0;
          }),
        ),
      ),
    ).toEqual(Array(7).fill(true));
    expect(errors).toEqual([]);
  });
}

test('cyclic links cross the Breeze and Emotiona boundary in both directions', async ({ page }) => {
  await page.goto('/projects/emotiona/');
  await page.getByRole('link', { name: 'Previous: Breeze' }).click();
  await expect(page).toHaveURL(/\/projects\/breeze\/$/);
  await page.locator('.next a').click();
  await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
});

for (const theme of ['ink', 'paper']) {
  test(`thumbnail labels remain readable in every state in ${theme}`, async ({ page }) => {
    await page.goto('/projects/upshot/');
    if (theme === 'paper') await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const tab = page.getByRole('tab', { name: 'atlas-board.png' });
    for (const state of ['inactive', 'hover', 'focus', 'selected']) {
      if (state === 'hover') await tab.hover();
      if (state === 'focus') {
        await page.mouse.move(0, 0);
        await page.getByRole('tab').first().focus();
        await page.keyboard.press('ArrowRight');
        await expect(tab).toBeFocused();
      }
      if (state === 'selected') await tab.click();
      const contrast = await tab.evaluate((el) => {
        function luminance(rgb: string) {
          const channels = rgb
            .match(/\d+/g)!
            .map((c) => Number(c) / 255)
            .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
          return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
        }
        const label = getComputedStyle(el.querySelector('.filename')!);
        const button = getComputedStyle(el);
        if (label.opacity !== '1' || button.opacity !== '1') return 0;
        const a = luminance(label.color) + 0.05;
        const b = luminance(button.backgroundColor) + 0.05;
        return Math.max(a / b, b / a);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    }
  });
}
