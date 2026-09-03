import { test, expect } from '@playwright/test';

/**
 * "Clear form" is owned by the engine (FormActionButtons + confirmClearForm):
 * clicking it must ask for confirmation with the shared message. We dismiss the
 * dialog (cancel) so nothing is wiped / reloaded.
 */
test('Clear form asks for confirmation via the engine helper', async ({ page }) => {
  await page.goto('/internal.html');

  let dialogMessage = '';
  page.once('dialog', (dialog) => {
    dialogMessage = dialog.message();
    dialog.dismiss();
  });

  await page.getByRole('button', { name: /clear form/i }).click();

  await expect.poll(() => dialogMessage).toContain('Clear the whole form');
});
