import { test, expect } from '@playwright/test';
import { APP, importInput, makeApplicationZip } from './fixtures';

/**
 * The engine stamps each export with the producing app's id (manifest.json) and
 * ApplicationImport's `expectedAppId` refuses archives from a different app or
 * without a manifest — so you cannot import one application's export into another.
 */
test('rejects an application exported from a different app', async ({ page }) => {
  await page.goto('/');

  const buffer = await makeApplicationZip('some-other-tool');
  await importInput(page).setInputFiles({
    name: 'foreign.zip',
    mimeType: 'application/zip',
    buffer,
  });

  await expect(page.getByText(/different tool/i)).toBeVisible();
});

test('rejects a ZIP with no manifest', async ({ page }) => {
  await page.goto('/');

  const buffer = await makeApplicationZip(undefined);
  await importInput(page).setInputFiles({
    name: 'no-manifest.zip',
    mimeType: 'application/zip',
    buffer,
  });

  await expect(page.getByText(/manifest\.json/i)).toBeVisible();
});

test('accepts an export from this same app', async ({ page }) => {
  await page.goto('/');

  const buffer = await makeApplicationZip(APP.appId);
  await importInput(page).setInputFiles({
    name: 'own.zip',
    mimeType: 'application/zip',
    buffer,
  });

  // No provenance error is shown for a matching appId.
  await expect(page.getByText(/different tool/i)).toHaveCount(0);
  await expect(page.getByText(/manifest\.json/i)).toHaveCount(0);
});
