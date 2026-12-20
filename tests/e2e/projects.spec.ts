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
  'scenerra',
];

function source(slug: string): ProjectFrontmatter {
  const markdown = readFileSync(`src/content/projects/${slug}.md`, 'utf8');
  return parse(markdown.split(/^---\s*$/m)[1]!);
}

const command = 'git clone https://github.com/octadecimal/upshot.git';

test('centers Folkstead artwork in each dossier gallery panel', async ({ page }) => {
  await page.setViewportSize({ width: 821, height: 900 });
  await page.goto('/projects/folkstead/');
  const images = ['dashboard.png', 'meetup.png', 'chat.png'];
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(images.length + 1);
  for (const [index, name] of [...images, 'architecture.svg'].entries()) {
    await expect(tabs.nth(index)).toHaveAccessibleName(name);
  }
  for (const name of images) {
    await page.getByRole('tab', { name }).click();
    await expect(page.getByRole('tabpanel').locator('img')).toHaveCSS('object-position', '50% 50%');
  }

  await page.goto('/projects/bloom/');
  await expect(page.getByRole('tabpanel').locator('img')).toHaveCSS('object-position', '50% 0%');
});

test('centers Folkstead artwork in gallery thumbnails and the next-project preview', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 900 });
  await page.goto('/projects/folkstead/');
  for (const name of ['dashboard.png', 'meetup.png', 'chat.png']) {
    const thumbnail = page.getByRole('tab', { name }).locator('img');
    await expect.soft(thumbnail).toHaveCSS('object-position', '50% 50%', { timeout: 1000 });
  }
  await expect(page.locator('.next .frame img')).toHaveCSS('object-fit', 'cover');

  await page.goto('/projects/upshot/');
  const preview = page.locator('.next .frame img');
  await expect.soft(preview).toHaveCSS('object-position', '50% 50%', { timeout: 1000 });
  await expect.soft(preview).toHaveCSS('object-fit', 'contain', { timeout: 1000 });

  await page.goto('/projects/ww-daybed/');
  await expect(page.getByRole('tabpanel').locator('img')).toHaveCSS('object-position', '50% 0%');
});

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
  const clearance = await manual.evaluate((el) => {
    const style = getComputedStyle(el);
    const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    return {
      reach,
      gap:
        el.getBoundingClientRect().top -
        document.querySelector('#copy-clone-status')!.getBoundingClientRect().bottom,
    };
  });
  expect(clearance.reach).toBeGreaterThan(0);
  expect(clearance.gap).toBeGreaterThan(clearance.reach);
  expect(
    await manual.evaluate((input: HTMLInputElement) => input.selectionEnd! - input.selectionStart!),
  ).toBe(command.length);
  await expect(page.locator('#copy-clone-status')).toContainText('Copy manually');
});

test('Upshot gallery synchronizes captions, tab focus and the layer diagram', async ({ page }) => {
  await page.goto('/projects/upshot/');
  const tabs = page.getByRole('tab');
  const names = [
    'workflow.png',
    'timeline.png',
    'companion.png',
    'questions.png',
    'plans.png',
    'chat.png',
    'architecture.svg',
  ];
  const architecture = names.length - 1;
  const project = source('upshot');
  await expect(tabs).toHaveText(names.map((name) => name.replace(/\.(png|svg)$/, '')));
  for (const [index, name] of names.entries()) {
    const tab = tabs.nth(index);
    await expect(tab).toHaveAccessibleName(name);
    if (index < architecture) {
      await expect(tab.locator('img')).toHaveCSS('object-position', '50% 50%');
    }
  }
  await tabs.first().focus();
  for (const [key, index] of [
    ['ArrowRight', 1],
    ['ArrowRight', 2],
    ['ArrowRight', 3],
    ['ArrowRight', 4],
    ['ArrowRight', 5],
    ['End', architecture],
    ['Home', 0],
    ['ArrowLeft', architecture],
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
    await expect(page.locator('#media-count')).toHaveText(`${index + 1} / ${names.length}`);
    await expect(page.locator('#media-caption')).toHaveText(
      project.media[index]?.caption ?? 'Three-layer architecture schematic.',
    );
    if (index === architecture) {
      await expect(page.getByRole('tabpanel').locator('svg')).toBeVisible();
      await expect(page.getByRole('tabpanel').getByRole('button')).toHaveCount(0);
      for (const layer of project.layers) {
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
  await page.getByRole('tab', { name: 'questions.png' }).click();
  const trigger = page.getByRole('button', { name: 'Zoom questions.png' });
  const dialog = page.locator('#lightbox');
  const close = dialog.getByRole('button', { name: 'Close' });
  const theme = await page.locator('html').getAttribute('data-theme');
  for (const exit of ['escape', 'backdrop', 'close']) {
    if (exit === 'escape') await trigger.press('Enter');
    else await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('octadecimal/upshot / questions.png');
    await expect(dialog).toHaveAccessibleDescription(
      source('upshot').media.find(({ label }) => label === 'questions.png')!.caption,
    );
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
    const prev = slugs[(index - 1 + slugs.length) % slugs.length]!;
    const next = slugs[(index + 1) % slugs.length]!;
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
      `${String(index + 1).padStart(2, '0')} / ${slugs.length}`,
    );
    await expect(
      page.getByRole('link', { name: `Previous: ${source(prev).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${prev}/`);
    await expect(
      page.getByRole('link', { name: `Next: ${source(next).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('.next a')).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('.next .label')).toHaveText(
      `Next project · ${source(next).index} / ${slugs.length}`,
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
    const rail = page.locator('.rail');
    if (slug === 'scenerra') {
      await expect(rail.getByRole('heading', { name: 'Languages' })).toHaveCount(0);
      await expect(rail.getByRole('heading', { name: 'Stack' })).toHaveCount(0);
      await expect(rail.getByRole('heading', { name: 'Design focus' })).toBeVisible();
      await expect(rail.locator('.chips li')).toHaveText([
        'Scene composition', 'Art direction', 'Asset variants',
      ]);
    } else {
      await expect(rail.locator('.chips li')).toHaveText(project.stack);
    }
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
    const tabCount = project.media.length + 1;
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(tabCount);
    await expect(page.locator('.thumbs img')).toHaveCount(project.media.length);
    await expect(page.getByRole('tab', { selected: false })).toHaveCount(project.media.length);
    if (slug === 'emotiona') {
      const order = ['playtest.png', 'optimizer.png', 'reels.png', 'payout-distribution.png', 'architecture.svg'];
      for (const [index, name] of order.entries()) {
        await expect(tabs.nth(index)).toHaveAccessibleName(name);
      }
    }
    for (const [i, item] of project.media.entries()) {
      const tab = page.getByRole('tab', { name: item.label, exact: true });
      if (i > 0) await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#media-count')).toHaveText(`${i + 1} / ${tabCount}`);
      await expect(page.locator('#media-caption')).toHaveText(item.caption);
      const img = page.getByRole('tabpanel').locator('img');
      await expect(img).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
      await expect(img).toHaveAttribute('srcset', /\.webp/);
      await img.evaluate((img: HTMLImageElement) => img.decode());
      if (item.objectPosition === '50% 50%') {
        await expect(img).toHaveCSS('object-position', '50% 50%');
      }
      await expect(
        page.getByRole('button', { name: `Zoom ${item.label}`, exact: true }),
      ).toBeVisible();
    }
    await page.getByRole('tab', { name: 'architecture.svg' }).click();
    await expect(page.locator('#media-count')).toHaveText(`${tabCount} / ${tabCount}`);
    await expect(page.getByRole('tabpanel').locator('svg.media-svg')).toBeVisible();
    await expect(page.locator('.zoom:visible')).toHaveCount(0);
    expect(
      await page.locator('main').evaluate((el) => el.getBoundingClientRect().top + scrollY),
    ).toBeCloseTo(top);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.rail')).toHaveCSS('position', 'static');
    await page.evaluate(() => document.fonts.ready);
    const pager = await page.locator('.pgr').evaluate((el) => {
      const count = el.querySelector('span')!;
      const [prev, next] = Array.from(el.querySelectorAll('a'), (link) =>
        link.getBoundingClientRect(),
      );
      return {
        lines:
          count.getBoundingClientRect().height / parseFloat(getComputedStyle(count).lineHeight),
        gap: next!.left - prev!.right,
        end: next!.right,
      };
    });
    expect(pager.lines).toBeLessThanOrEqual(2);
    expect(pager.gap).toBeGreaterThanOrEqual(0);
    expect(pager.end).toBeLessThanOrEqual(390);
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
    ).toEqual(Array(project.media.length * 2 + 1).fill(true)); // Panels, thumbnails, and next card.
    expect(errors).toEqual([]);
  });
}

test('cyclic links cross the Scenerra and Emotiona boundary in both directions', async ({ page }) => {
  await page.goto('/projects/emotiona/');
  await page.getByRole('link', { name: 'Previous: Scenerra' }).click();
  await expect(page).toHaveURL(/\/projects\/scenerra\/$/);
  await page.locator('.next a').click();
  await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
});

for (const theme of ['ink', 'paper']) {
  test(`thumbnail labels remain readable in every state in ${theme}`, async ({ page }) => {
    await page.goto('/projects/upshot/');
    if (theme === 'paper') await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const tab = page.getByRole('tab', { name: 'timeline.png' });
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

test('Medspread uses the apex host on Home and in both dossier links', async ({ page }) => {
  const destination = 'https://medspread.io';
  await page.goto('/projects/medspread/');
  await expect(page.locator('.pacts .solid')).toHaveAttribute('href', destination);
  await expect(page.locator('.rlinks a').first()).toHaveAttribute('href', destination);
  await page.goto('/');
  await expect(page.locator('main a[href*="medspread.io"]')).toHaveAttribute('href', destination);
});

for (const [width, height] of [
  [1280, 720],
  [390, 844],
] as const) {
  test(`zoom magnifies, pans with the keyboard and fits the full image at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/projects/upshot/');
    const trigger = page.getByRole('button', { name: 'Zoom workflow.png' });
    const dialog = page.locator('#lightbox');
    const image = dialog.getByRole('img');
    const close = dialog.getByRole('button', { name: 'Close' });
    const stageWidth = (await trigger.boundingBox())!.width;
    await trigger.press('Enter');
    await image.evaluate((el: HTMLImageElement) => el.decode());
    expect((await image.boundingBox())!.width).toBeGreaterThan(stageWidth);
    const viewport = dialog.getByRole('region', { name: 'Screenshot' });
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Fit image' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(viewport).toBeFocused();
    for (const [key, axis] of [
      ['ArrowRight', 'scrollLeft'],
      ['ArrowDown', 'scrollTop'],
    ] as const) {
      await page.keyboard.press(key);
      await expect.poll(() => viewport.evaluate((el, axis) => el[axis], axis)).toBeGreaterThan(0);
    }
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Zoom in' })).toBeFocused();
    expect(
      await viewport.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
      ]),
    ).toEqual([0, 0]);
    const fitted = await image.boundingBox();
    const ratio = await image.evaluate(
      (el: HTMLImageElement) => el.naturalWidth / el.naturalHeight,
    );
    expect(fitted!.width / fitted!.height).toBeCloseTo(ratio, 2);
    await page.keyboard.press('Enter');
    expect((await image.boundingBox())!.width).toBeGreaterThan(stageWidth);
    expect(
      await dialog.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
      ]),
    ).toEqual([0, 0]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(close).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });
}
