import { test, expect } from '@playwright/test';
import { APP, openFirstDatasetModal } from './fixtures';

/**
 * The per-dataset justification is a common dataset extra field (required for
 * every dataset, supplied via ContentPack.datasetExtraFields and merged by the
 * engine's resolveDatasetExtraFields). This exercises that mechanism end-to-end:
 * saving with it empty is blocked; filling it lets the selection save.
 */
test('dataset justification (common extra field) is required, then saves', async ({ page }) => {
  // Accept any stray window.alert/confirm (e.g. the "select a part" alert).
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/internal.html');

  const modal = await openFirstDatasetModal(page, APP.firstDatasetName);

  // If the dataset has parts, pick one so the parts check does not short-circuit.
  const parts = modal.locator('input[type="checkbox"]');
  if (await parts.count()) {
    await parts.first().click({ force: true });
  }

  // Saving with an empty justification surfaces the required-field error.
  await modal.getByRole('button', { name: /save selection/i }).click();
  await expect(modal.getByText(/this field is required/i)).toBeVisible();

  // Filling the justification lets the dialog save and close.
  await modal.locator('textarea').first().fill('We need this dataset for the analysis.');
  await modal.getByRole('button', { name: /save selection/i }).click();
  await expect(modal).toBeHidden();
});
