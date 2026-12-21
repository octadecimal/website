import { expect, test } from '@playwright/test';

for (const [slug, name] of [
  ['scenerra', 'Scenerra'],
  ['mle', 'MLE Platform'],
  ['ww-daybed', 'Bay Window Daybed'],
] as const) {
  test(`${name} uses plain frames in Selected work and the project viewer`, async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#work article').filter({
      has: page.getByRole('link', { name, exact: true }),
    });
    await expect(card.locator('.frame img')).toBeVisible();
    await expect.soft(card.locator('.chrome')).toBeHidden({ timeout: 1000 });

    await card.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(`/projects/${slug}/`);
    const panel = page.getByRole('tabpanel');
    await expect(panel.locator('.frame img')).toBeVisible();
    await expect(panel.locator('.chrome')).toBeHidden({ timeout: 1000 });
  });
}

test('web cards can show the live domain while Next project uses a plain preview', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#work article').filter({
    has: page.getByRole('link', { name: 'Folkstead', exact: true }),
  });
  await expect(card.locator('.frame img')).toBeVisible();
  await expect(card.locator('.chrome')).toBeVisible();
  await expect(card.locator('.chrome')).toHaveText('folkstead.app');

  await page.goto('/projects/ww-daybed/');
  const next = page.getByRole('link', { name: /Next project Upshot/ });
  await expect(next.locator('img')).toBeVisible();
  await expect(next.locator('.chrome')).toBeHidden();
});
