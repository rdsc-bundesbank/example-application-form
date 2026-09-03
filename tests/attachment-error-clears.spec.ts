import {test, expect} from '@playwright/test';
import {APP} from './fixtures';

test('missing attachment error clears after upload', async ({page}) => {
  await page.goto('/');

  await page.getByRole('button', {name: /validate application/i}).click();
  const upload = page.locator('li', {hasText: APP.attachmentLabel}).first();

  await expect(upload.getByText(/A file must be uploaded here/i)).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await upload.locator('input[type="file"]').setInputFiles(APP.attachmentFile);

  await expect(upload.getByText(/A file must be uploaded here/i)).toHaveCount(0);
});
