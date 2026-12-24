import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { ProjectFrontmatter } from '../../src/lib/project-schema';

const slugs = [
  'upshot',
  'folkstead',
  'emotiona',
  'scenaria',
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
  'bloom',
  'tapjob',
];

const chronological = [
  ...slugs.slice(0, 8), 'mesh', 'quietly', 'bloom', 'tapjob', 'spacer', 'storm', 'bloom-unity',
  'o8', 'slotr', 'longlost-unity', 'homespace', 'chisel', 'rust-slotsim', 'cs-genetic-reelstrips',
  'octane-core', 'hx-neato-core', 'alchemical', 'unity-terrain-gen', 'voyage', 'nodebend',
  'curvebend', 'neuralsense', 'tilebreeze', 'breeze',
];

function source(slug: string): ProjectFrontmatter {
  const markdown = readFileSync(`src/content/projects/${slug}.md`, 'utf8');
  return parse(markdown.split(/^---\s*$/m)[1]!);
}

const command = 'git clone https://github.com/octadecimal/upshot.git';

test('centers Folkstead artwork in each dossier gallery panel', async ({ page }) => {
  await page.setViewportSize({ width: 821, height: 900 });
  await page.goto('/projects/folkstead/');
  const images = ['Dashboard', 'Meetup', 'Chat'];
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(images.length + 1);
  for (const [index, name] of [...images, 'Architecture diagram'].entries()) {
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
  for (const name of ['Dashboard', 'Meetup', 'Chat']) {
    const thumbnail = page.getByRole('tab', { name }).locator('img');
    await expect.soft(thumbnail).toHaveCSS('object-position', '50% 50%', { timeout: 1000 });
  }

  await page.goto('/projects/emotiona/');
  const preview = page.locator('.next img');
  await expect(preview).toHaveAttribute('src', /scenaria-scene/);
  await expect(preview).toHaveCSS('object-fit', 'contain');

  await page.goto('/projects/breeze/');
  await expect(page.locator('a.next')).toHaveAttribute('href', '/projects/upshot/');
  await expect(preview).toHaveCSS('object-fit', 'contain');

  await page.goto('/projects/upshot/');
  await expect(page.locator('a.next')).toHaveAttribute('href', '/projects/folkstead/');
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
    'Workflow',
    'Timeline',
    'Companion',
    'Questions',
    'Plans',
    'Chat',
    'Architecture diagram',
  ];
  const architecture = names.length - 1;
  const project = source('upshot');
  await expect(tabs.locator('.filename')).toHaveText(names);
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
    if (index === architecture) await expect(page.locator('#media-count')).toBeHidden();
    else await expect(page.locator('#media-count')).toHaveText(
      (index + 1) + ' / ' + architecture,
    );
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

test('gallery rotates screenshots every six seconds only while in view', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto('/projects/upshot/');
  const stage = page.locator('.pstage');
  const selected = page.getByRole('tab', { selected: true });
  const { media } = source('upshot');
  await expect(stage).not.toBeInViewport();
  await page.clock.runFor(6500);
  await expect(selected).toHaveAccessibleName('Workflow');

  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toBeInViewport();
  await page.clock.runFor(5900);
  await expect(selected).toHaveAccessibleName('Workflow');
  await page.clock.runFor(250);
  await expect(selected).toHaveAccessibleName('Timeline');
  await expect(page.locator('#media-caption')).toHaveText(media[1]!.caption);
  for (const [index, name] of ['Companion', 'Questions', 'Plans', 'Chat'].entries()) {
    await page.clock.runFor(6000);
    await expect(selected).toHaveAccessibleName(name);
    await expect(page.locator('#media-caption')).toHaveText(media[index + 2]!.caption);
    await expect(page.locator('#media-count')).toHaveText(`${index + 3} / ${media.length}`);
  }
  await page.clock.runFor(6000);
  await expect(selected).toHaveAccessibleName('Workflow');
  await expect(page.locator('#media-caption')).toHaveText(media[0]!.caption);
  await expect(page.locator('#media-count')).toHaveText(`1 / ${media.length}`);
  await expect(page.locator('body')).toBeFocused();
});

test('a hidden tab freezes the six-second timer and its progress line', async ({ page }) => {
  await page.clock.install();
  await page.goto('/projects/emotiona/');
  const stage = page.locator('#media-stage');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toBeInViewport();
  await page.clock.runFor(2000);
  const progress = stage.locator('..').locator('.progress');
  await expect(progress).toHaveCSS('height', '2px');
  const setHidden = (hidden: boolean) => page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { configurable: true, value });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await setHidden(true);
  const before = await progress.evaluate(async (line) => {
    const animation = line.getAnimations()[0]!;
    await animation.ready;
    return animation.currentTime;
  });
  await page.clock.runFor(8000);
  expect(await progress.evaluate((line) => line.getAnimations()[0]!.currentTime)).toBe(before);
  const selected = page.getByRole('tab', { selected: true });
  await expect(selected).toHaveAccessibleName('Playtest');
  await setHidden(false);
  await page.clock.runFor(3300);
  await expect(selected).toHaveAccessibleName('Playtest');
  await page.clock.runFor(1000);
  await expect(selected).toHaveAccessibleName('Optimizer');
});

for (const slug of ['upshot', 'bloom']) {
  test(`${slug} screenshot captions keep the mobile thumbnails in place`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/projects/${slug}/`);
    await page.evaluate(() => document.fonts.ready);
    const thumbnails = page.getByRole('tablist', { name: 'Project visuals' });
    const tabs = thumbnails.getByRole('tab');
    const documentTop = () =>
      thumbnails.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await tabs.first().focus();
    const initialTop = await documentTop();

    for (const item of source(slug).media.slice(1)) {
      await page.keyboard.press('ArrowRight');
      await expect(thumbnails.getByRole('tab', { selected: true })).toHaveAccessibleName(RegExp(item.label.replace(/\.png$/, '').replaceAll('-', ' '), 'i'));
      await expect(page.locator('#media-caption')).toHaveText(item.caption);
      expect(Math.abs(await documentTop() - initialTop)).toBeLessThan(0.5);
    }
  });
}

test('gallery freezes on hover and focus and requires Play after manual selection', async ({ page }) => {
  await page.clock.install();
  await page.goto('/projects/upshot/');
  const stage = page.locator('.pstage');
  const selected = page.getByRole('tab', { selected: true });
  await stage.hover();
  await page.clock.runFor(6500);
  await expect(selected).toHaveAccessibleName('Workflow');
  await page.mouse.move(0, 0);
  await page.clock.runFor(6100);
  await expect(selected).toHaveAccessibleName('Timeline');

  const zoom = page.getByRole('button', { name: 'Zoom Timeline' });
  await zoom.focus();
  await page.clock.runFor(6500);
  await expect(zoom).toBeFocused();
  await expect(selected).toHaveAccessibleName('Timeline');
  await expect(page.getByRole('button', { name: 'Pause slideshow' })).toBeVisible();
  await zoom.press('ArrowRight');
  await expect(selected).toHaveAccessibleName('Companion');
  await page.getByRole('button', { name: 'Zoom Companion' }).blur();
  await page.clock.runFor(6100);
  await expect(selected).toHaveAccessibleName('Companion');
  await page.getByRole('button', { name: 'Play slideshow' }).click();
  await page.mouse.move(0, 0);
  await expect(page.getByRole('button', { name: 'Pause slideshow' })).toBeFocused();
  await page.clock.runFor(6100);
  await expect(selected).toHaveAccessibleName('Questions');
  await page.mouse.move(0, 0);
  await stage.hover();
  await page.clock.runFor(6500);
  await expect(selected).toHaveAccessibleName('Questions');
  await page.getByRole('button', { name: 'Pause slideshow' }).click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(6500);
  await expect(selected).toHaveAccessibleName('Questions');
  await page.getByRole('tab', { name: 'Architecture diagram' }).click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(6500);
  await expect(selected).toHaveAccessibleName('Architecture diagram');
});

test('the pause control has a visible Play icon in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/projects/upshot/');
  await page.getByRole('button', { name: 'Pause slideshow' }).click();
  const play = page.getByRole('button', { name: 'Play slideshow' });
  const color = await play.evaluate((button) => {
    const icon = getComputedStyle(button, '::before');
    return { icon: icon.backgroundColor, control: getComputedStyle(button).color };
  });
  expect(color.icon).toBe(color.control);
});

test('revealing the playback control preserves the mobile caption layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scripts = '**/_astro/*.js';
  await page.route(scripts, (route) => route.abort());
  await page.goto('/projects/bloom/');
  await page.evaluate(() => document.fonts.ready);
  const thumbnails = page.getByRole('tablist', { name: 'Project visuals' });
  const caption = page.locator('#media-caption');
  const initialWidth = (await caption.boundingBox())!.width;
  const initialTop = (await thumbnails.boundingBox())!.y;
  await expect(page.getByRole('button', { name: /slideshow/ })).toBeHidden();
  await page.unroute(scripts);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pause slideshow' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect((await caption.boundingBox())!.width).toBeCloseTo(initialWidth);
  expect(Math.abs((await thumbnails.boundingBox())!.y - initialTop)).toBeLessThan(0.5);
});

test.describe('mobile gallery playback', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('tapping Play restarts the slideshow without another focus change', async ({ page }) => {
    await page.clock.install();
    await page.goto('/projects/upshot/');
    await page.getByRole('button', { name: 'Pause slideshow' }).tap();
    await page.getByRole('button', { name: 'Play slideshow' }).tap();
    await page.clock.runFor(6200);
    await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Timeline');
  });

  test('a vertical touch scroll pauses playback only during the gesture', async ({ page, context }) => {
    await page.clock.install();
    await page.goto('/projects/upshot/');
    const zoom = page.getByRole('button', { name: 'Zoom Workflow' });
    await zoom.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await zoom.boundingBox())!;
    const centerX = Math.round(x + width / 2);
    const centerY = Math.round(y + height / 2);
    const scrollTop = await page.evaluate(() => window.scrollY);
    const client = await context.newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: centerX, y: centerY }],
    });
    await page.clock.runFor(6100);
    const selected = page.getByRole('tab', { selected: true });
    await expect(selected).toHaveAccessibleName('Workflow');
    for (const distance of [25, 50, 80]) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove', touchPoints: [{ x: centerX, y: centerY - distance }],
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollTop);
    await page.clock.runFor(6100);
    await expect(selected).toHaveAccessibleName('Timeline');
  });
});

test('reduced motion keeps the gallery manual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/projects/upshot/');
  await page.locator('.pstage').scrollIntoViewIfNeeded();
  await page.clock.runFor(6500);
  await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Workflow');
  await expect(page.getByRole('button', { name: /slideshow/ })).toBeHidden();
  const timeline = page.getByRole('tab', { name: 'Timeline' });
  await timeline.click();
  await expect(timeline).toHaveAttribute('aria-selected', 'true');
});

test('zoom opens fitted and advances independently to the next screenshot', async ({ page }) => {
  await page.goto('/projects/emotiona/');
  await page.getByRole('tab').first().click();
  await expect(page.getByRole('button', { name: 'Next screenshot' })).toBeVisible();
  await page.locator('.zoom:visible').press('Enter');
  const dialog = page.getByRole('dialog');
  const viewport = dialog.getByRole('region', { name: 'Screenshot' });
  await dialog.getByRole('img').evaluate((img: HTMLImageElement) => img.decode());
  expect(await viewport.evaluate((el) => [
    el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight,
  ])).toEqual([0, 0]);
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toHaveAccessibleName('Emotiona · Optimizer');
  await expect(dialog.getByText('2 / 4', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('status')).toHaveText('Emotiona · Optimizer, 2 / 4');
  const last = dialog.getByRole('button', { name: 'Next screenshot' });
  await last.focus();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Actual size' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(last).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Zoom Optimizer' })).toBeFocused();
});

test('the screenshot visible on pointerdown stays selected through a slide transition', async ({ page }) => {
  await page.clock.install();
  await page.goto('/projects/emotiona/');
  const stage = page.locator('#media-stage');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toBeInViewport();
  await page.clock.runFor(6100);
  await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Optimizer');

  const incoming = page.getByRole('button', { name: 'Zoom Optimizer' });
  const box = (await incoming.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await stage.evaluate((el) => {
    for (const animation of el.getAnimations({ subtree: true })) {
      animation.pause();
      animation.currentTime = 20;
    }
  });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await stage.evaluate((el) => {
    for (const animation of el.getAnimations({ subtree: true })) animation.finish();
  });
  await page.mouse.up();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Emotiona · Playtest');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Zoom Playtest' })).toBeFocused();

  await page.mouse.down();
  await page.mouse.move(x + 30, y);
  await page.mouse.move(x, y);
  await page.mouse.up();
  await expect(dialog).toBeHidden();
});

test('thumbnail labels preserve acronyms and eager images load below the fold', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto('/projects/rust-slotsim/');
  const strip = page.getByRole('tablist', { name: 'Project visuals' });
  await expect(strip).not.toBeInViewport();
  await expect(strip.getByRole('tab', { name: 'CLI run' })).toHaveCount(1);
  await expect(strip.getByRole('tab', { name: 'Architecture diagram' })).toHaveCount(1);
  const thumbs = strip.locator('img');
  await expect.poll(() => thumbs.evaluateAll((images: HTMLImageElement[]) =>
    images.every((image) => image.loading === 'eager' && image.naturalWidth > 0),
  )).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test.describe('touch zoom', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('tapping the stage over each modal control only opens the pressed image', async ({ page }) => {
    await page.clock.install();
    await page.goto('/projects/emotiona/');
    const dialog = page.getByRole('dialog');
    const trigger = page.getByRole('button', { name: 'Zoom Playtest' });
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('img').evaluate((img: HTMLImageElement) => img.decode());
    const targets = await Promise.all(['Close', 'Previous screenshot', 'Next screenshot'].map(
      name => dialog.getByRole('button', { name, exact: true }).evaluate(el => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x + width / 2, y + height / 2] as const;
      }),
    ));
    await page.reload();
    for (const [x, y] of targets) {
      await trigger.evaluate((el, targetY) => {
        const { top, height } = el.getBoundingClientRect();
        window.scrollBy({ top: top + height / 2 - targetY, behavior: 'instant' });
      }, y);
      await page.touchscreen.tap(x, y);
      await expect(dialog).toHaveAccessibleName('Emotiona · Playtest');
      await page.clock.runFor(6200);
      await expect(dialog).toHaveAccessibleName('Emotiona · Playtest');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Zoom Playtest' })).toBeFocused();
    }
  });

  test('tap, double tap, swipe, pan, pinch and backdrop gestures stay distinct', async ({ page, context }) => {
    await page.clock.install();
    await page.goto('/projects/emotiona/');
    await page.getByRole('button', { name: 'Zoom Playtest' }).tap();
    const dialog = page.getByRole('dialog');
    const image = dialog.getByRole('img');
    const media = dialog.getByRole('region', { name: 'Screenshot' });
    const actual = dialog.getByRole('button', { name: 'Actual size' });
    const fit = dialog.getByRole('button', { name: 'Fit to screen' });
    await image.evaluate((img: HTMLImageElement) => img.decode());
    await expect(actual).toBeVisible();
    const client = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: { x: number; y: number; id?: number }[]) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints });
    const frame = (await media.boundingBox())!;
    const shot = (await image.boundingBox())!;
    const center = { x: Math.round(shot.x + shot.width / 2), y: Math.round(shot.y + shot.height / 2) };
    const letterbox = shot.y > frame.y + 2
      ? { x: center.x, y: Math.round(frame.y + 1) }
      : { x: Math.round(frame.x + 1), y: center.y };
    await touch('touchStart', letterbox);
    await touch('touchEnd');
    await page.clock.runFor(350);
    await expect(actual).toBeVisible();

    await touch('touchStart', center);
    await touch('touchEnd');
    await expect(fit).toBeVisible();
    await fit.press('Enter');
    await expect(actual).toBeVisible();
    await touch('touchStart', center);
    await touch('touchEnd');
    await touch('touchStart', center);
    await touch('touchEnd');
    await page.clock.runFor(350);
    await expect(fit).toBeVisible();

    async function dragLeft() {
      await touch('touchStart', center);
      for (const dx of [20, 55, 90]) await touch('touchMove', { x: center.x - dx, y: center.y });
      await touch('touchEnd');
    }
    const leftBefore = await media.evaluate((el) => el.scrollLeft);
    await dragLeft();
    await expect.poll(() => media.evaluate((el) => el.scrollLeft)).toBeGreaterThan(leftBefore);
    await expect(dialog).toHaveAccessibleName('Emotiona · Playtest');
    await fit.press('Enter');
    await expect(actual).toBeVisible();

    await touch('touchStart', { ...center, id: 1 });
    await touch('touchStart', { ...center, id: 1 }, { x: center.x + 25, y: center.y, id: 2 });
    await touch('touchMove', { x: center.x - 20, y: center.y, id: 1 }, { x: center.x + 45, y: center.y, id: 2 });
    await touch('touchEnd');
    await page.clock.runFor(350);
    await expect(actual).toBeVisible();
    await dragLeft();
    await expect(dialog).toHaveAccessibleName('Emotiona · Optimizer');
    await expect(actual).toBeVisible();

    const bounds = (await dialog.boundingBox())!;
    const outside = { x: 3, y: bounds.y > 20 ? 3 : 840 };
    await touch('touchStart', center);
    await touch('touchMove', outside);
    await touch('touchEnd');
    await expect(dialog).toBeVisible();
    await touch('touchStart', outside);
    await touch('touchMove', { x: outside.x + 50, y: outside.y });
    await touch('touchEnd');
    await expect(dialog).toBeVisible();
    await page.touchscreen.tap(outside.x, outside.y);
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: 'Zoom Optimizer' })).toBeFocused();
  });
});

test('double-clicking zoom pixels toggles size once', async ({ page }) => {
  await page.goto('/projects/emotiona/');
  await page.getByRole('button', { name: 'Zoom Playtest' }).press('Enter');
  const dialog = page.getByRole('dialog');
  const image = dialog.getByRole('img');
  await image.evaluate((img: HTMLImageElement) => img.decode());
  await image.dblclick();
  await expect(dialog.getByRole('button', { name: 'Fit to screen' })).toBeVisible();
  await image.dblclick();
  await expect(dialog.getByRole('button', { name: 'Actual size' })).toBeVisible();
});

test('a mobile screenshot swipe selects the next image without opening zoom', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto('/projects/upshot/');
    const first = page.getByRole('button', { name: 'Zoom Workflow' });
    await first.scrollIntoViewIfNeeded();
    await first.tap();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(first).toBeFocused();
    const { x, y, width, height } = (await first.boundingBox())!;
    const centerY = Math.round(y + height / 2);
    const startX = Math.round(x + width * 0.75);
    const client = await context.newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: startX, y: centerY }],
    });
    for (const distance of [30, 70, 120]) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove', touchPoints: [{ x: startX - distance, y: centerY }],
      });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const dialog = page.getByRole('dialog');
    await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Timeline');
    await expect(dialog).toBeHidden();
    await expect(page.locator('#media-panel-0')).toBeHidden();
    const next = page.getByRole('button', { name: 'Zoom Timeline' });
    await expect(next).toBeFocused();
    await next.tap();
    await expect(dialog).toBeVisible();
  } finally {
    await context.close();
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
  await expect(page.locator('#copy-clone')).toHaveAccessibleName('✓ copied');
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
  await expect(page.locator('#copy-clone')).toHaveAccessibleName('✓ copied');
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
  await page.getByRole('tab', { name: 'Questions' }).click();
  const trigger = page.getByRole('button', { name: 'Zoom Questions' });
  const dialog = page.locator('#lightbox');
  const close = dialog.getByRole('button', { name: 'Close' });
  const theme = await page.locator('html').getAttribute('data-theme');
  for (const exit of ['escape', 'backdrop', 'close']) {
    if (exit === 'escape') await trigger.press('Enter');
    else await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('Upshot · Questions');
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
    const order = index < 8 ? slugs.slice(0, 8) : chronological;
    const position = order.indexOf(slug);
    const prev = order[(position - 1 + order.length) % order.length]!;
    const next = order[(position + 1) % order.length]!;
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
    expect(await page.title()).toContain(`${project.name} |`);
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

    await expect(page.locator('.path a').first()).toHaveAttribute('href', '/');
    await expect(page.getByRole('link', { name: project.category, exact: true })).toHaveAttribute(
      'href', `/?domain=${project.categorySlug}#index`,
    );
    await expect(page.locator('.path b')).toHaveText(project.name);
    await expect(
      page.getByRole('link', { name: `Previous: ${source(prev).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${prev}/`);
    await expect(
      page.getByRole('link', { name: `Next: ${source(next).name}`, exact: true }),
    ).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('#project-compact a').first()).toHaveAttribute('href', `/projects/${prev}/`);
    await expect(page.locator('#project-compact a').last()).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('a.next')).toHaveAttribute('href', `/projects/${next}/`);
    await expect(page.locator('.next small')).toHaveText('Next project');
    await expect(page.locator('.next p')).toHaveText(source(next).homeTagline);
    await expect(page.locator('.tag')).toHaveText(project.tagline);
    await expect(page.locator('.facts dt')).toHaveText(['Status', 'Year', 'Built with']);
    await expect(page.locator('.facts dd')).toHaveText([
      project.status,
      project.year,
      (project.designFocus ?? project.stack.slice(0, 2)).join(' · '),
    ]);
    await expect(page.locator('.story h2')).toHaveText(['Why I built it', 'What I did', 'Where it is now']);
    await expect(page.locator('.story p')).toHaveText(Object.values(project.story));
    await expect(page.locator('.pmain h2').nth(3)).toHaveText('Overview');
    await expect(page.locator('.prose')).toHaveText(project.summary);
    await expect(page.locator('.layers b')).toHaveText(project.layers.map((l) => l.name));
    await expect(page.locator('.hi li')).toHaveText(project.highlights);
    await expect(page.locator('.llist span')).toHaveText(
      project.languages.map((l) => l.percent + '%'),
    );
    const rail = page.locator('.rail');
    await expect(rail.getByRole('button', { name: 'Copy clone command' })).toBeVisible();
    await expect(page.locator('.pacts button')).toHaveCount(0);
    if (slug === 'scenaria') {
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
    await expect(page.locator('.pstage .chrome')).toHaveCount(0);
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
      const order = ['Playtest', 'Optimizer', 'Reels', 'Payout distribution', 'Architecture diagram'];
      for (const [index, name] of order.entries()) {
        await expect(tabs.nth(index)).toHaveAccessibleName(name);
      }
    }
    for (const [i, item] of project.media.entries()) {
      const tab = tabs.nth(i);
      if (i > 0) await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#media-count')).toHaveText(`${i + 1} / ${project.media.length}`);
      await expect(page.locator('#media-caption')).toHaveText(item.caption);
      const img = page.getByRole('tabpanel').locator('img');
      await expect(img).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
      await expect(img).toHaveAttribute('srcset', /\.webp/);
      await img.evaluate((img: HTMLImageElement) => img.decode());
      if (item.objectPosition === '50% 50%') {
        await expect(img).toHaveCSS('object-position', '50% 50%');
      }
      await expect(
        page.getByRole('button', { name: `Zoom ${await tab.getAttribute('title')}`, exact: true }),
      ).toBeVisible();
    }
    await page.getByRole('tab', { name: 'Architecture diagram' }).click();
    await expect(page.locator('#media-count')).toBeHidden();
    await expect(page.getByRole('tabpanel').locator('svg.media-svg')).toBeVisible();
    await expect(page.locator('.zoom:visible')).toHaveCount(0);
    expect(
      await page.locator('main').evaluate((el) => el.getBoundingClientRect().top + scrollY),
    ).toBeCloseTo(top);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.rail')).toHaveCSS('position', 'static');
    await page.evaluate(() => document.fonts.ready);
    const pager = await page.locator('.crumb .pgr').evaluate((el) => {
      const [prev, next] = Array.from(el.querySelectorAll('a'), (link) =>
        link.getBoundingClientRect(),
      );
      return {
        gap: next!.left - prev!.right,
        end: next!.right,
      };
    });
    await expect(page.locator('.crumb .pgr .name').first()).toBeHidden();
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
      await page.locator('.path a').first().evaluate((el) => {
        const text = document.createRange();
        text.selectNodeContents(el);
        return text.getClientRects().length;
      }),
    ).toBe(1);
    // The compact pager can still be translating after the viewport resize.
    await expect.poll(() =>
      page.locator('.path a, .pgr a, .pacts .btn, .thumbs button, .rlinks a')
        .evaluateAll((els) =>
          els.flatMap(el => {
            const { width, height } = el.getBoundingClientRect();
            return Math.min(height, width) < 44 ? [{ text: el.textContent, width, height }] : [];
          }),
        ),
    ).toEqual([]);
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

test('switches to the selected cycle when a chronological neighbor is selected', async ({ page }) => {
  await page.goto('/projects/mesh/');
  await page.getByRole('link', { name: 'Previous: Bay Window Daybed' }).click();
  await expect(page).toHaveURL(/\/projects\/ww-daybed\/$/);
  await page.locator('a.next').click();
  await expect(page).toHaveURL(/\/projects\/upshot\/$/);
  await page.getByRole('link', { name: 'Previous: Bay Window Daybed' }).click();
  await expect(page).toHaveURL(/\/projects\/ww-daybed\/$/);
});

for (const theme of ['ink', 'paper']) {
  test(`compact navigation activates, resizes and reverses in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/projects/emotiona/');
    if (theme === 'paper') await page.locator('#theme').click();
    const bar = page.locator('#project-compact');
    const heading = page.getByRole('heading', { level: 1 });
    const compact = page.getByRole('navigation', { name: 'Adjacent projects (compact)' });
    const previous = bar.locator('a').first();
    await expect(compact).toHaveCount(0);
    await previous.evaluate(link => link.focus());
    await expect(previous).not.toBeFocused();
    const scrollPastHeading = () => heading.evaluate(el => {
      const headerBottom = document.querySelector('.hdr')!.getBoundingClientRect().bottom;
      window.scrollBy({ top: el.getBoundingClientRect().bottom - headerBottom + 12, behavior: 'instant' });
    });
    await scrollPastHeading();
    await expect(compact.getByRole('link', { name: 'Next: Scenaria' })).toBeVisible();
    await expect(heading).toHaveCSS('opacity', '0');
    const bounds = () => bar.evaluate(el => {
      const box = el.getBoundingClientRect();
      return {
        gap: box.top - document.querySelector('.hdr')!.getBoundingClientRect().bottom,
        height: box.height,
      };
    });
    await expect.poll(bounds).toEqual({ gap: 0, height: 52 });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.locator('.hdr').evaluate(el => el.getBoundingClientRect().bottom))
      .toBeLessThan(61);
    await scrollPastHeading();
    await expect.poll(bounds).toEqual({ gap: 0, height: 48 });
    await expect(bar).toHaveAttribute('aria-hidden', 'false');
    await expect(bar.locator('small')).toBeHidden();
    for (const width of [320, 375, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await scrollPastHeading();
      await expect.poll(bounds).toEqual({ gap: 0, height: 48 });
      const targets = await compact.getByRole('link').evaluateAll(links =>
        links.map(link => link.getBoundingClientRect().toJSON()),
      );
      expect(targets).toHaveLength(2);
      for (const target of targets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
      }
      expect(targets[0]!.right).toBeLessThanOrEqual(targets[1]!.left);
      expect(targets[1]!.right).toBe(width - 16);
    }
    const facts = await page.locator('.facts').evaluate(el => {
      const [first, second, third] = Array.from(el.children, cell => cell.getBoundingClientRect());
      return first!.left === third!.left && first!.width + second!.width === third!.width &&
        second!.bottom === third!.top && getComputedStyle(el.children[2]!).borderLeftWidth === '0px';
    });
    expect(facts).toBe(true);
    await previous.evaluate(link => link.focus({ preventScroll: true }));
    await expect(previous).toBeFocused();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(compact).toHaveCount(0);
    await expect(heading).toBeFocused();
    await expect(heading).toHaveCSS('opacity', '1');
    await expect(page.locator('.crumb .pgr')).toBeVisible();
  });
}

for (const theme of ['ink', 'paper']) {
  test(`thumbnail labels remain readable in every state in ${theme}`, async ({ page }) => {
    await page.goto('/projects/upshot/');
    if (theme === 'paper') await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const tab = page.getByRole('tab', { name: 'Timeline' });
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
    const trigger = page.getByRole('button', { name: 'Zoom Workflow' });
    const dialog = page.locator('#lightbox');
    const image = dialog.getByRole('img');
    const close = dialog.getByRole('button', { name: 'Close' });
    await trigger.press('Enter');
    await image.evaluate((el: HTMLImageElement) => el.decode());
    const viewport = dialog.getByRole('region', { name: 'Screenshot' });
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    const size = dialog.getByRole('button', { name: 'Actual size' });
    await expect(size).toBeFocused();
    const fitted = await image.boundingBox();
    const ratio = await image.evaluate((el: HTMLImageElement) => el.naturalWidth / el.naturalHeight);
    expect(fitted!.width / fitted!.height).toBeCloseTo(ratio, 2);
    await page.keyboard.press('Enter');
    expect((await image.boundingBox())!.width).toBeGreaterThan(fitted!.width);
    await page.keyboard.press('Tab');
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
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(size).toBeFocused();
    expect(
      await viewport.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
      ]),
    ).toEqual([0, 0]);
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
