import { expect, test } from '@playwright/test';

test.describe('shared shell invariants', () => {
  test('renders head metadata with canonical trailing-slash URL and absolute og:image', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBe('https://octadecimal.com/');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/^https:\/\/octadecimal\.com\/.+\.png$/);

    const iconHrefs = [
      await page.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute('href'),
      await page.locator('link[rel="icon"][sizes="48x48"]').getAttribute('href'),
      await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'),
    ];
    expect(iconHrefs).toEqual(['/favicon.svg?v=dh', '/favicon.ico?v=dh', '/apple-touch-icon.png?v=dh']);
    for (const href of iconHrefs) {
      const iconRes = await page.request.get(href!);
      expect(iconRes.status(), `Icon asset ${href} should resolve 200`).toBe(200);
    }
    await expect(page.locator('.brand .mark')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  for (const saved of ['slate', 'phosphor', 'invalid', 'paper', null]) {
    test(`applies ${saved} preference before the first body render`, async ({ page }) => {
      await page.addInitScript((value) => {
        if (value) localStorage.setItem('octadecimal-theme', value);
        const observer = new MutationObserver(() => {
          if (document.body) {
            observer.disconnect();
            document.body.dataset['initial'] = document.documentElement.dataset['theme'];
          }
        });
        observer.observe(document, { subtree: true, childList: true });
      }, saved);
      await page.goto('/');
      const theme = saved === 'paper' ? 'paper' : 'ink';
      await expect(page.locator('body')).toHaveAttribute('data-initial', theme);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator(theme === 'ink' ? '.moon' : '.sun')).toBeVisible();
      if (saved === 'slate' || saved === 'phosphor') {
        expect(await page.evaluate(() => localStorage.getItem('octadecimal-theme'))).toBe('ink');
      }
    });
  }

  test('switches with blocked storage and ignores shortcuts in editors', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      });
    });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'ink');
    await page.keyboard.press('t');
    await expect(html).toHaveAttribute('data-theme', 'paper');
    await page.locator('#theme').click();
    await expect(html).toHaveAttribute('data-theme', 'ink');
    await page.evaluate(() => {
      const editor = document.createElement('div');
      editor.contentEditable = 'true';
      document.body.append(editor);
      editor.focus();
    });
    await page.keyboard.type('t/');
    await page.keyboard.press('Control+k');
    await expect(page.locator('#pal')).toBeHidden();
    await expect(html).toHaveAttribute('data-theme', 'ink');
  });

  test('accepts a shifted slash without hijacking other shifted shortcuts', async ({ page }) => {
    await page.goto('/');
    const body = page.locator('body');
    const search = page.locator('#pal');
    for (const event of [
      { key: 'K', ctrlKey: true },
      { key: 'K', metaKey: true },
      { key: 't' },
      { key: '?' },
    ]) {
      await body.dispatchEvent('keydown', { ...event, shiftKey: true });
      await expect(search).toBeHidden();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
    }

    // On a German keyboard, Shift+7 produces the slash character.
    const slash = { key: '/', code: 'Digit7', shiftKey: true };
    await body.dispatchEvent('keydown', slash);
    await expect(search.getByRole('textbox')).toBeFocused();
    await search.getByRole('textbox').fill('bloom');
    await search.getByRole('textbox').dispatchEvent('keydown', slash);
    await expect(search.getByRole('textbox')).toHaveValue('bloom');
  });

  test('opens footer destinations in isolated tabs', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('footer a:not([href^="mailto:"])');
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  test('copies the contact address independently by keyboard and reports a denial', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          async writeText(text: string) {
            if (text !== 'dheyes@gmail.com' || document.activeElement?.closest('footer')) {
              throw new DOMException('Clipboard access denied', 'NotAllowedError');
            }
          },
        },
      });
    });
    await page.goto('/about/');
    const controls = page.getByRole('button', { name: 'Copy', exact: true });
    await expect(controls).toHaveCount(3);
    const profile = page.locator('.aside').getByRole('button');
    const looking = page.locator('.looking').getByRole('button');
    const footer = page.locator('footer').getByRole('button');
    await profile.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.aside').getByRole('button', { name: 'Copied' })).toBeFocused();
    await expect(looking).toHaveText('Copy');
    await looking.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('.looking').getByRole('button', { name: 'Copied' })).toBeFocused();
    await footer.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('footer').getByRole('status')).toHaveText('Could not copy. Select the address to copy it.');
    await expect(footer).toHaveText('Copy');
    await expect(page.locator('footer').getByRole('link', { name: 'dheyes@gmail.com' })).toHaveAttribute('href', 'mailto:dheyes@gmail.com');
  });

  test('keeps the 404 label readable on its rendered background', async ({ page }) => {
    await page.goto('/404.html');
    for (const theme of ['ink', 'paper']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const contrast = await page.locator('.nf-code').evaluate((label) => {
        // Composite the translucent label over the page before computing WCAG luminance.
        const ctx = document.createElement('canvas').getContext('2d')!;
        function luminance(color: string) {
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          const pixel = ctx.getImageData(0, 0, 1, 1).data;
          return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
            const c = pixel[i]! / 255;
            return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          }, 0);
        }
        const style = getComputedStyle(label);
        luminance(getComputedStyle(document.body).backgroundColor);
        const bg = luminance(style.backgroundColor);
        const fg = luminance(style.color);
        return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
      });
      expect(contrast, theme).toBeGreaterThanOrEqual(4.5);
      await page.keyboard.press('t');
    }
  });

  test('filters, resets, announces and opens real links in order', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    const dialog = page.getByRole('dialog');
    const input = dialog.getByRole('textbox');
    const links = dialog.getByRole('link');
    await expect(input).toBeFocused();
    await expect(links).toHaveCount(31);
    await expect(links.first()).toHaveAttribute('href', '/projects/emotiona/');
    await expect(links.nth(3)).toHaveAttribute('href', '/projects/scenerra/');
    await expect(links.last()).toHaveAttribute('href', '/projects/bloom/');
    await input.press('ArrowDown');
    await expect(dialog.locator('.sel')).toContainText('Upshot');
    await expect(dialog.locator('.announcement')).toHaveText('Upshot, 2 of 31');
    await expect(links.first()).toHaveAccessibleName(/^Emotiona\b/);
    await links.first().hover();
    await expect(links.first().locator('.y')).toHaveCSS('color', 'rgb(127, 136, 129)');
    await input.fill('  FoLksTEad ');
    await expect(dialog.locator('.sel')).toContainText('Folkstead');
    const searchCases = [
      ['React', 'folkstead'],
      ['Blender 5.2', 'ww-daybed'],
      ['Shell / JS', 'folkstead'],
      ['Platforms', 'folkstead'],
    ] as const;
    for (const [query, project] of searchCases) {
      await input.fill(query);
      await expect(dialog.locator(`a[href="/projects/${project}/"]`)).toBeVisible();
    }
    await input.fill('demodemo');
    await expect(links).toHaveCount(0);
    await input.fill('<img src=x>');
    await expect(dialog.getByRole('status')).toHaveText('No projects match. Try a language or domain.');
    await expect(links).toHaveCount(0);
    await input.press('Enter');
    await expect(input).toBeFocused();
    const developerTools = dialog.getByRole('button', { name: 'Developer Tools' });
    await input.press('Shift+Tab');
    await expect(developerTools).toBeFocused();
    await developerTools.press('Tab');
    await expect(input).toBeFocused();
    await input.press('Tab');
    await page.keyboard.press('Tab');
    const rust = dialog.getByRole('button', { name: 'Rust' });
    await expect(rust).toBeFocused();
    await rust.press('Enter');
    await expect(input).toHaveValue('Rust');
    await expect(input).toBeFocused();
    await expect(links.first()).toBeVisible();
    await expect(rust).toBeHidden();
    await input.fill('');
    await input.press('ArrowDown');
    await input.press('ArrowUp');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
  });

  test('refilters and returns focus after tapping an empty-state suggestion', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
    try {
      const page = await context.newPage();
      await page.goto('/');
      await page.locator('#open-pal').tap();
      const dialog = page.getByRole('dialog');
      const input = dialog.getByRole('textbox');
      await input.fill('impossible query');
      await dialog.getByRole('button', { name: 'Unity' }).tap();
      await expect(input).toHaveValue('Unity');
      await expect(input).toBeFocused();
      await expect(dialog.getByRole('link').first()).toBeVisible();
      await expect(dialog.getByRole('button', { name: 'Unity' })).toBeHidden();
    } finally {
      await context.close();
    }
  });

  test('contains focus, restores the invoker and only dismisses on intentional clicks', async ({
    page,
  }) => {
    await page.goto('/about/');
    const trigger = page.locator('#open-pal');
    const dialog = page.getByRole('dialog');
    const input = dialog.getByRole('textbox');
    await trigger.click();
    await expect(dialog.getByText('t theme')).toHaveCount(0);
    await input.press('Shift+Tab');
    await expect(dialog.getByRole('link').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await input.pressSequentially('t/');
    await expect(input).toHaveValue('t/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
    await input.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole('button', { name: 'Close search' }).click();
    await expect(trigger).toBeFocused();
    for (const key of ['Control+k', 'Meta+k']) {
      await page.locator('.brand').focus();
      await page.keyboard.press(key);
      await expect(input).toHaveValue('');
      await dialog.locator('.pal-foot').click();
      await expect(input).toBeVisible();
      await page.mouse.click(5, 5);
      await expect(dialog).toHaveCount(0);
      await expect(page.locator('.brand')).toBeFocused();
    }
  });

  for (const width of [1440, 820, 390, 388, 375, 361, 320]) {
    test(`keeps full-width main, aligned gutters and sticky controls at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const height = width > 820 ? 60 : 56;
      await expect(page.locator('.hdr .wrap')).toHaveCSS('height', height + 'px');
      await expect(page.locator('main')).toHaveCSS('width', width + 'px');
      for (const selector of ['.brand', 'main .wrap > :first-child']) {
        const box = await page.locator(selector).first().boundingBox();
        const gutter = selector === '.brand' && width > 700 ? 20 : 16;
        expect(box?.x).toBe(Math.max(0, (width - 1240) / 2) + (width > 820 ? 40 : gutter));
      }
      expect((await page.locator('.foot-top').boundingBox())?.x).toBe(
        width > 820 ? Math.max(0, (width - 1240) / 2) + 40 : 16,
      );
      const brand = page.getByRole('link', { name: 'Dylan Heyes home', exact: true });
      await expect(brand).toBeVisible();
      await expect(brand.getByText('DH', { exact: true })).toBeVisible();
      if (width <= 700) {
        await expect(brand.getByText('Dylan Heyes', { exact: true })).toBeHidden();
      } else {
        await expect(brand.getByText('Dylan Heyes', { exact: true })).toBeVisible();
      }
      for (const theme of width <= 700 ? ['ink', 'paper'] : ['ink']) {
        if (theme === 'paper') await page.getByRole('button', { name: 'Switch theme' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const metrics = await page
          .locator('.hdr a,.hdr button')
          .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
        let end = 0;
        for (const box of metrics) {
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(end);
          end = box.right;
        }
        expect(end).toBeLessThanOrEqual(width);
        if (width <= 700) {
          const [about, search, switcher] = await page
            .locator('.hdr .nav a:last-child, .hdr .kbtn, .hdr .ibtn')
            .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
          expect(search!.left - about!.right).toBe(8);
          expect(switcher!.left - search!.right).toBe(8);
          expect(width - switcher!.right).toBe(16);
        }
      }
      await page.evaluate(() => window.scrollTo(0, 600));
      expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(page.locator('.nav [aria-current]')).toHaveText('Work');
      const foot = page.locator('footer');
      await expect(foot.getByRole('heading')).toHaveText('Thanks for looking around. My résumé has the full work history, patents and downloads. Or just say hello.');
      await expect(foot.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', 'mailto:dheyes@gmail.com');
      await expect(foot.getByRole('link', { name: 'Source on GitHub' })).toHaveAttribute('href', 'https://github.com/octadecimal/website');
      await expect(foot.getByRole('link')).toHaveCount(7);
      const actions = foot.locator('.foot-links');
      if (width <= 820) {
        await expect(actions).toHaveCSS('display', 'grid');
        const buttons = await actions.getByRole('link').all();
        const boxes = await Promise.all(buttons.map((button) => button.boundingBox()));
        expect(boxes[0]?.y).toBe(boxes[1]?.y);
        expect(boxes[2]?.y).toBe(boxes[3]?.y);
        expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y);
        expect(boxes[0]?.x).toBe(boxes[2]?.x);
        expect(boxes[1]?.x).toBe(boxes[3]?.x);
      }
    });
  }
});
