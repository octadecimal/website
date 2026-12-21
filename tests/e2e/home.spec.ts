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
  await expect(page.locator('.stat b')).toHaveText(['18', '16', '100+', '31']);
  await expect(page.locator('.stat span')).toHaveText([
    'years building software professionally',
    'years in regulated casino gaming',
    'games built on the platform I designed',
    'personal projects in this index',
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

test('Now building and the chronological index work without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/');
    const panel = page.getByRole('complementary', { name: 'Now building' });
    const picks = panel.locator('.nrow');
    await expect(panel.locator('small')).toHaveText('Updated Dec 2026');
    await expect(picks.locator('b')).toHaveText(['Emotiona', 'Upshot', 'Folkstead', 'Medspread', 'Virtue Crew']);
    await expect(picks.locator('div span')).toHaveText([
      'A studio for exploring slot math.',
      'A workflow plugin for coding agents.',
      'A home for independent communities.',
      'Medication scheduling across web and Android.',
      'An invite-only meetup planner with group chat and RSVP proposals.',
    ]);
    await expect(picks.locator('.st')).toHaveText(['active', 'v4', 'pre-release', 'active', 'active']);
    expect(await picks.evaluateAll((links: HTMLAnchorElement[]) => links.map((link) => link.pathname)))
      .toEqual(['emotiona', 'upshot', 'folkstead', 'medspread', 'virtue-crew'].map(path));
    await expect(picks.nth(3).locator('img')).toHaveAttribute('src', /medspread-dashboard/);
    await expect(panel.getByRole('link', { name: 'All 31 projects' })).toHaveAttribute('href', '#index');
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
    const rows = page.locator('#index .row');
    await expect(rows.and(page.locator(`[href="${path('upshot')}"]`)).locator('.st'))
      .toHaveText('active · v4');
    await expect(rows.locator('.no')).toHaveCount(0);
    const tileProjects = await rows.filter({ has: page.locator('.initial') }).evaluateAll(
      (links: HTMLAnchorElement[]) => links.map((link) => link.pathname).sort(),
    );
    expect(tileProjects).toEqual([
      'alchemical', 'chisel', 'cs-genetic-reelstrips', 'curvebend', 'mesh', 'nodebend',
      'o8', 'rust-slotsim', 'slotr', 'storm', 'unity-terrain-gen', 'voyage',
    ].map(path));
    await expect(rows.locator('.sel')).toHaveText(Array(8).fill('Selected'));
    expect(await rows.filter({ has: page.locator('.sel') }).evaluateAll(
      (links: HTMLAnchorElement[]) => links.map((link) => link.pathname),
    )).toEqual(years[2026].slice(0, 8).map(path));
    for (const [slug, letter, summary] of [
      ['mesh', 'M', 'Run, watch and steer local coding-agent sessions across your repositories.'],
      ['chisel', 'C', 'A hex-grid strategy prototype with pathfinding and generated terrain.'],
      ['rust-slotsim', 'R', 'An early Rust slot-math simulator and reel-strip generator.'],
    ] as const) {
      const row = rows.and(page.locator(`[href="${path(slug)}"]`));
      await expect(row.locator('.initial')).toHaveText(letter);
      await expect(row.locator('.ds')).toHaveText(summary);
      await expect(row.locator('.st')).toHaveText(slug === 'mesh' ? 'active' : 'archived · prototype');
    }
    expect(await rows.evaluateAll((links) => links.every((row) => {
      const box = row.getBoundingClientRect();
      return box.width >= 44 && box.height >= 44 && Boolean(row.querySelector('.ds')?.textContent?.trim());
    }))).toBe(true);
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
  await expect(cards.locator('.go')).toHaveText(Array(8).fill('View project →'));
  await expect(page.locator('#work .sec-head p')).toHaveText("A few I'd show you first.");
  await expect(cards.locator('.cmeta .category')).toHaveText([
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
    'active · v4',
    'pre-release',
    'in design',
    'active',
    'active',
    'active',
    'v4 model',
  ]);
  await expect(cards.locator('.sum')).toHaveText(
    'Interactive workbench pairing a TypeScript studio with a compiled Rust core to simulate paytables, volatility profiles, and payout distributions.',
  );
  await expect(cards.locator('li')).toHaveText(['TypeScript', 'Rust', 'Simulation']);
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
  expect(images).toEqual(Array(32).fill(true));
  const sites = [
    'https://www.emotiona.app',
    'https://www.upshot-plugin.com',
    'https://www.folkstead.app',
    'https://github.com/octadecimal/scenerra',
    'https://medspread.io',
    'https://www.virtue-crew.com',
    null,
    null,
  ];
  await page.locator('#work .btn').focus();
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
      await expect(card.locator('.ext')).toHaveCount(0);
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
  test(`Now building, stats alignment and responsive layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('.cta a').last().focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'dheyes@gmail.com', exact: true }).first()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Copy', exact: true }).first()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.nrow').first()).toBeFocused();
    await expect(page.locator('.card .frame').first()).toHaveCSS('transition-duration', '0s');
    const cells = await page.locator('.stats > div').evaluateAll((items) => items.map((cell) => {
      const { x, y, width } = cell.getBoundingClientRect();
      const css = getComputedStyle(cell);
      return { x, y, width, left: css.borderLeftWidth, top: css.borderTopWidth, padding: css.paddingLeft };
    }));
    expect(cells).toHaveLength(4);
    expect(new Set(cells.map(cell => cell.width)).size).toBe(1);
    expect(cells[0]).toMatchObject({ left: '0px', top: '0px', padding: '0px' });
    expect(cells[1]).toMatchObject({ left: '1px', top: '0px' });
    if (width === 390) {
      expect(cells[2]).toMatchObject({ x: cells[0]?.x, left: '0px', padding: '0px', top: '1px' });
      expect(cells[3]).toMatchObject({ x: cells[1]?.x, y: cells[2]?.y, left: '1px', top: '1px' });
      expect(cells[2]!.y).toBeGreaterThan(cells[0]!.y);
    } else {
      expect(cells.slice(2).every(cell => cell.left === '1px' && cell.top === '0px')).toBe(true);
      expect(new Set(cells.map(cell => cell.y)).size).toBe(1);
    }
    if (width === 1440) {
      const stages = await page.locator('.work .card:not(.lead,.sm) .stage').evaluateAll(
        (items) => items.map((stage) => stage.getBoundingClientRect().height),
      );
      expect(stages).toHaveLength(4);
      expect(Math.max(...stages) - Math.min(...stages)).toBeLessThan(1);
    }
    const widths = await page
      .locator('.card')
      .evaluateAll((cards) => cards.map((c) => c.clientWidth));
    expect(new Set(widths).size).toBe(width === 390 ? 1 : 3);
    await page.locator('#work .btn').click();
    await expect(page).toHaveURL(/#index$/);
    await expect(page.locator('.yr h3').first()).toHaveCSS(
      'position',
      width === 390 ? 'static' : 'sticky',
    );
    await expect(page.locator('.th').first()).toHaveCSS('width', width === 390 ? '72px' : '64px');
    await expect(page.locator('.th').first()).toHaveCSS('height', width === 390 ? '46px' : '40px');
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
    if (width === 390) {
      expect(await chips.last().evaluate((last) =>
        last.getBoundingClientRect().top > last.parentElement!.firstElementChild!.getBoundingClientRect().top,
      )).toBe(true);
      expect(await filters.evaluate(el => el.scrollWidth)).toBe(await filters.evaluate(el => el.clientWidth));
    }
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
          await expect(page.locator(`.row:visible[data-category="${await chip.getAttribute('data-filter')}"]`)).toHaveCount(count);
        await expect(page.locator('.yr:visible:not(:has(.row:visible))')).toHaveCount(0);
        await expect(page.locator('.nrow:visible')).toHaveCount(5);
        await expect(page.locator('.card:visible')).toHaveCount(8);

      }
    }
    await expect(page.locator('.yr:visible')).toHaveCount(12);
  });
}

test('restores valid index filters on reload and Back and Forward', async ({ page }) => {
  await page.goto('/?domain=games-math#index');
  const filters = page.getByRole('group', { name: 'Filter by domain' });
  const games = filters.getByRole('button', { name: /^Games & Math / });
  const craft = filters.getByRole('button', { name: /^Physical Craft / });
  const all = filters.getByRole('button', { name: /^All / });
  const rows = page.locator('#index .row:visible');
  await expect(games).toHaveAttribute('aria-pressed', 'true');
  await expect(rows).toHaveCount(domains.find(([name]) => name === 'Games & Math')![1]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://octadecimal.com/');

  await craft.click();
  await expect(page).toHaveURL(/\/\?domain=craft#index$/);
  await expect(rows).toHaveCount(1);
  await expect(page.locator('#index .yr:visible')).toHaveCount(1);
  await page.reload();
  await expect(craft).toHaveAttribute('aria-pressed', 'true');
  await all.click();
  await expect(page).toHaveURL(/\/#index$/);
  await expect(rows).toHaveCount(31);
  await page.goBack();
  await expect(craft).toHaveAttribute('aria-pressed', 'true');
  await expect(rows).toHaveCount(1);
  await page.goBack();
  await expect(games).toHaveAttribute('aria-pressed', 'true');
  await page.goForward();
  await expect(craft).toHaveAttribute('aria-pressed', 'true');
  await page.goForward();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(rows).toHaveCount(31);
});

test('falls back to All for an unknown, empty or duplicate domain', async ({ page }) => {
  for (const query of ['domain=unknown', 'domain=', 'domain=craft&domain=craft', 'domain=craft&domain=platforms']) {
    await page.goto(`/?${query}#index`);
    await expect(page.getByRole('button', { name: /^All / })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index .row:visible')).toHaveCount(31);
  }
});
