import { expect, test } from '@playwright/test';

const EM_DASH = /\u2014/;

test('copy feedback has clean rendered text and accessible names', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/projects/emotiona/');
  const clone = page.locator('#copy-clone');
  await clone.click();
  await expect(clone).toHaveAccessibleName(/^✓ copied$/);
  await expect(page.locator('#copy-clone-status')).toHaveText('Clone command copied');

  const footer = page.locator('footer');
  const email = footer.getByRole('button', { name: 'Copy', exact: true });
  await email.click();
  await expect(footer.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
  await expect(footer.getByRole('status')).toHaveText('Copied email address.');
});

test('search announcements and no-match suggestions have clean punctuation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Search projects' }).click();
  const search = page.getByRole('dialog');
  const input = search.getByRole('textbox');
  const status = search.getByRole('status');
  await input.fill('scenerra');
  await expect(status).toHaveText(/Scenerra, \d+ of \d+/);
  await expect(status).not.toContainText(EM_DASH);

  await input.fill('impossible query');
  await expect(status).toHaveText('No projects match. Try a language or domain.');
  for (const label of ['Rust', 'Unity', 'Platforms', 'Developer Tools']) {
    const suggestion = search.getByRole('button', { name: label, exact: true });
    await expect(suggestion).toBeVisible();
    await expect(suggestion).toHaveText(label);
  }
});

test('changing zoom slides keeps the title, caption and controls free of em dashes', async ({ page }) => {
  await page.goto('/projects/emotiona/');
  await page.getByRole('tab').first().click();
  await page.locator('.zoom:visible').press('Enter');
  const zoom = page.getByRole('dialog');
  await zoom.getByRole('button', { name: 'Next screenshot', exact: true }).click();
  await expect(zoom).toHaveAccessibleName('Emotiona · Optimizer');
  await expect(zoom).toHaveAccessibleDescription(/\S/);
  await expect(zoom).not.toHaveAccessibleDescription(EM_DASH);
  await expect(zoom.getByRole('status')).toHaveText('Emotiona · Optimizer, 2 / 4');
  await expect(zoom.getByRole('heading')).not.toContainText(EM_DASH);
  await expect(zoom.locator('#lb-cap')).not.toContainText(EM_DASH);
  expect(await zoom.ariaSnapshot()).not.toMatch(EM_DASH);
});
