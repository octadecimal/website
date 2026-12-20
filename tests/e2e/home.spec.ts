import { expect, test } from '@playwright/test';

const years = {
  2026: [
    'emotiona',
    'upshot',
    'folkstead',
    'scenerra',
    'medspread',
    'virtue-crew',
    'mle',
    'ww-daybed',
    'mesh',
    'quietly',
    'bloom',
  ],
  2025: ['spacer', 'storm'],
  2024: ['bloom-unity'],
  2023: ['o8'],
  2022: ['slotr'],
  2019: ['longlost-unity'],
  2017: ['homespace', 'chisel', 'rust-slotsim', 'cs-genetic-reelstrips', 'octane-core'],
  2016: ['hx-neato-core'],
  2014: ['alchemical', 'unity-terrain-gen'],
  2013: ['voyage'],
  2010: ['nodebend', 'curvebend', 'neuralsense'],
  2009: ['tilebreeze', 'breeze'],
};
const path = (id: string) => `/projects/${id}/`;

test('centers opted-in artwork in selected cards and index thumbnails', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  for (const [slug, position] of [
    ['folkstead', '50% 50%'],
    ['upshot', '50% 50%'],
    ['scenerra', '50% 50%'],
    ['ww-daybed', '0% 0%'],
  ] as const) {
    const href = `[href="${path(slug)}"]`;
    await expect(page.locator('.card').filter({ has: page.locator(`a${href}`) }).locator('.frame img'))
      .toHaveCSS('object-position', position);
    await expect(page.locator(`a.row${href} .th img`))
      .toHaveCSS('object-position', position);
  }
});

test('introduces Dylan and separates career length from project statistics', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('main h1')).toHaveText(
    'I build game platforms, engines, and the tools around them. Off the clock: more code, woodworking, and pizza from scratch.',
  );
  await expect(page.locator('.kicker')).toHaveText('Principal Software Architect · Las Vegas');
  await expect(page.locator('.intro')).toHaveText(
    "I've been programming for fun since 1998 and professionally for 18 years, 16 of them on regulated casino games and the platforms behind them. Most recently, as Principal Architect at MahiGaming (Games Global), I designed the game platform that replaced the legacy stack across four studios: a custom engine with a rich, interactive visual authoring environment, now behind 100+ games. I've never stopped building for fun, either: lately that's community apps, AI developer tools and woodworking projects designed in code.",
  );
  await expect(page.locator('.cta a')).toHaveText(['Get in touch', 'Résumé ↗', 'GitHub ↗', 'LinkedIn ↗']);
  expect(
    await page.locator('.cta a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
  ).toEqual([
    'mailto:dheyes@gmail.com',
    'https://www.dylanheyes.com',
    'https://github.com/octadecimal',
    'https://www.linkedin.com/in/dylanheyes/',
  ]);
  await expect(page.locator('.stat b')).toHaveText(['18', '2009', '7', '4']);
  await expect(page.locator('.stat span')).toHaveText([
    'years building software professionally',
    'oldest code in this index',
    'primary languages across 31 projects',
    'iterations of one daybed',
  ]);
  await expect(page.locator('.availability')).toHaveText('Open to principal and architect roles, remote or in Las Vegas');
  await expect(page.locator('.hero a', { hasText: 'dheyes@gmail.com' })).toHaveAttribute('href', 'mailto:dheyes@gmail.com');
  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', await page.locator('.intro').innerText());
  }
  const glow = await page.locator('.hero').evaluate((hero) => {
    const style = getComputedStyle(hero, '::before');
    return [hero.parentElement!.tagName, style.width, style.height, style.backgroundImage];
  });
  expect(glow).toEqual(['MAIN', '1440px', '520px', expect.stringContaining('radial-gradient')]);
  await expect(page.locator('.hero .wrap')).toHaveCSS('width', '1240px');
  await expect(page.locator('#d-peek, .d-keys')).toHaveCount(0);
});

test('each timeline link has a large equivalent in the static chronological index', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/');
    await expect(page.locator('.tl-head span')).toHaveText(['31 projects by year', '2009 — 2026']);
    await expect(page.locator('.tl-leg span')).toHaveText(['active', 'in progress', 'archived']);
    await expect(page.locator('.tl-col')).toHaveCount(18);
    await expect(page.locator('.tl-col:last-child a')).toHaveCount(11);
    await expect(page.locator('.tl a')).toHaveCount(31);
    await expect(page.locator('.row')).toHaveCount(31);
    await expect(page.locator('.filters')).toBeHidden();
    const groups = await page.locator('.yr').evaluateAll((groups) =>
      groups.map((group) => ({
        year: group.querySelector('h3')!.firstChild!.textContent,
        links: [...group.querySelectorAll('a')].map((a) => a.pathname),
      })),
    );
    expect(groups).toEqual(
      Object.entries(years)
        .reverse()
        .map(([year, ids]) => ({ year, links: ids.map(path) })),
    );
    const dots = await page.locator('.tl-col').evaluateAll((columns) =>
      columns.flatMap((column, i) =>
        [...column.querySelectorAll('a')].map((dot) => {
          const row = document.querySelector<HTMLAnchorElement>(
            `#index a[href="${dot.pathname}"]`,
          )!;
          return {
            href: dot.pathname,
            label: dot.ariaLabel,
            expected: [
              row.querySelector('.nm')!.textContent,
              2009 + i,
              row.querySelector('.st')!.textContent,
            ].join(', '),
            size: Math.min(row.offsetWidth, row.offsetHeight),
          };
        }),
      ),
    );
    expect(dots.map((dot) => dot.href)).toEqual(Object.values(years).flat().map(path));
    for (const dot of dots) {
      expect(dot.label).toBe(dot.expected);
      expect(dot.size).toBeGreaterThanOrEqual(44);
    }
    await page.locator('.row').last().click();
    await expect(page).toHaveURL(/\/projects\/breeze\/$/);
  } finally {
    await page.close();
  }
});

test('selected work uses local screenshots, independent site links and keyboard order', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  const cards = page.locator('.card');
  await expect(cards.locator('h3')).toHaveText([
    'Emotiona',
    'Upshot',
    'Folkstead',
    'Scenerra',
    'Medspread',
    'Virtue Crew',
    'MLE Platform',
    'Bay Window Daybed',
  ]);
  expect(
    await cards.locator('h3 a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
  ).toEqual(years[2026].slice(0, 8).map(path));
  await expect(cards.locator('.n')).toHaveText(['01', '02', '03', '04', '05', '06', '07', '08']);
  await expect(cards.locator('.tag')).toHaveCount(8);
  await expect(cards.locator('.cmeta span:nth-child(2)')).toHaveText([
    'Games & Math',
    'Developer Tools',
    'Platforms',
    'Games & Math',
    'Platforms',
    'Platforms',
    'Developer Tools',
    'Physical Craft',
  ]);
  await expect(cards.locator('.st')).toHaveText([
    'active',
    'active · v3',
    'pre-release',
    'in design',
    'active',
    'active',
    'active',
    'v4 model',
  ]);
  await expect(cards.locator('.sum')).toHaveText(
    'Interactive workbench pairing a TypeScript studio frontend with a compiled Rust core to simulate paytables, volatility profiles, and payout distributions.',
  );
  await expect(cards.locator('li')).toHaveText(['TypeScript', 'Rust', 'pnpm', 'Simulation']);
  await expect(cards.first().locator('img')).toHaveAttribute('src', /emotiona-overview/);
  const images = await page.locator('main img').evaluateAll(async (images) =>
    Promise.all(
      images.map(async (img) => {
        const image = img as HTMLImageElement;
        image.loading = 'eager';
        await image.decode();
        return image.currentSrc.startsWith(location.origin + '/_astro/') && image.naturalWidth > 0;
      }),
    ),
  );
  expect(images).toEqual(Array(39).fill(true));
  const sites = [
    'https://www.emotiona.app',
    'https://www.upshot-plugin.com',
    'https://www.folkstead.app',
    null,
    'https://medspread.io',
    'https://www.virtue-crew.com',
    null,
    null,
  ];
  await page.locator('#work .tlink').focus();
  for (const [i, site] of sites.entries()) {
    const card = cards.nth(i);
    await page.keyboard.press('Tab');
    await expect(card.locator('h3 a')).toBeFocused();
    if (site) {
      const link = card.locator('a.ext');
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      await expect(link).toHaveAttribute('href', site);
      await expect(link).toHaveAttribute('target', '_blank');
      await link.click({ trial: true });
    } else {
      await expect(card.locator('span.ext')).toHaveText('2026');
      await expect(card.locator('a')).toHaveCount(1);
    }
  }
  await page.keyboard.press('Tab');
  await expect(page.locator('.chip').first()).toBeFocused();
  expect(errors).toEqual([]);
  await cards.first().click({ position: { x: 60, y: 80 } });
  await expect(page).toHaveURL(/\/projects\/emotiona\/$/);
});

test('fits Emotiona lead artwork to its frame across the mobile breakpoint', async ({ page }) => {
  await page.setViewportSize({ width: 821, height: 900 });
  await page.goto('/');
  const frame = page.locator('.card.lead .frame');
  const image = frame.locator('img');
  await expect(image).toBeVisible();
  expect(await image.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const { width, height } = img.getBoundingClientRect();
    const naturalRatio = img.naturalWidth / img.naturalHeight;
    return Math.abs(height - width / naturalRatio);
  })).toBeLessThan(1);
  await expect.soft(frame).toHaveCSS('border-bottom-width', '1px', { timeout: 1000 });
  await expect.soft(frame).toHaveCSS('border-bottom-style', 'solid', { timeout: 1000 });
  await expect.soft(frame).toHaveCSS('border-bottom-left-radius', '10px', { timeout: 1000 });

  await page.setViewportSize({ width: 820, height: 900 });
  await expect(image).toHaveCSS('object-fit', 'cover');
});

test.describe('full-row tablet card', () => {
  test.use({ deviceScaleFactor: 1 });

  for (const width of [821, 1080]) {
    test(`loads a screenshot wide enough for the last card at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const image = page.locator('.work article').last().locator('img');
      await image.scrollIntoViewIfNeeded();
      const { rendered, pixels } = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        // Reading the chosen file alone avoids srcset density correction of naturalWidth.
        const file = new Image();
        file.src = img.currentSrc;
        await file.decode();
        return { rendered: img.clientWidth, pixels: file.naturalWidth };
      });
      expect(rendered).toBe(width - 140);
      expect(pixels).toBeGreaterThanOrEqual(rendered);
    });
  }
});

const domains = [
  ['All', 31],
  ['Platforms', 5],
  ['Developer Tools', 7],
  ['Games & Math', 18],
  ['Physical Craft', 1],
] as const;

for (const width of [1440, 390]) {
  test(`edge labels, motion and responsive layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('.cta a').last().focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'dheyes@gmail.com', exact: true }).first()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Copy', exact: true }).first()).toBeFocused();
    await page.keyboard.press('Tab');
    const first = page.locator('.tl a').first();
    await expect(first).toBeFocused();
    await expect(first.locator('span')).toHaveText('TileBreeze · 2009');
    for (const dot of [first, page.locator('.tl a').last()]) {
      if (dot !== first) await dot.hover();
      const label = dot.locator('span');
      await expect(label).toBeVisible();
      const box = (await label.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await expect(page.locator('.card .frame').first()).toHaveCSS('transition-duration', '0s');
    const overlapping = await page.locator('.tl a').evaluateAll((links) => {
      const boxes = links.map((a) => a.getBoundingClientRect());
      return boxes.some((a, i) =>
        boxes
          .slice(i + 1)
          .some(
            (b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
          ),
      );
    });
    expect(overlapping).toBe(false);
    const widths = await page
      .locator('.card')
      .evaluateAll((cards) => cards.map((c) => c.clientWidth));
    expect(new Set(widths).size).toBe(width === 390 ? 1 : 3);
    await page.locator('#work .tlink').click();
    await expect(page).toHaveURL(/#index$/);
    await expect(page.locator('.yr h3').first()).toHaveCSS(
      'position',
      width === 390 ? 'static' : 'sticky',
    );
    await expect(page.locator('.th').first()).toHaveCSS('width', width === 390 ? '72px' : '64px');
    await expect(page.locator('.th').first()).toHaveCSS('height', width === 390 ? '48px' : '42px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect((await page.locator('.hdr').boundingBox())?.y).toBe(0);
    await page.locator('.brand').click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
  test(`domain filters isolate rows and reset at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#index');
    const filters = page.getByRole('group', { name: 'Filter by domain' });
    const chips = filters.getByRole('button');
    await expect(chips).toHaveCount(5);
    await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
    const totals = domains.map(([, n]) => String(n));
    for (const mode of ['pointer', 'keyboard']) {
      for (const [name, count] of [...domains.slice(1), domains[0]]) {
        const chip = filters.getByRole('button', { name: new RegExp('^' + name + ' ') });
        if (mode === 'pointer') await chip.click();
        else await chip.press('Space');
        await expect(filters.locator('[aria-pressed=true]')).toHaveCount(1);
        await expect(chip).toHaveAttribute('aria-pressed', 'true');
        await expect(chips.locator('small')).toHaveText(totals);
        await expect(page.locator('.row:visible')).toHaveCount(count);
        if (name !== 'All')
          await expect(page.locator(`.row:visible[data-category="${name}"]`)).toHaveCount(count);
        await expect(page.locator('.yr:visible:not(:has(.row:visible))')).toHaveCount(0);
        await expect(page.locator('.tl a:visible')).toHaveCount(31);
        await expect(page.locator('.card:visible')).toHaveCount(8);
        if (width === 390 && name === 'Physical Craft')
          expect(await filters.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      }
    }
    await expect(page.locator('.yr:visible')).toHaveCount(12);
  });
}
