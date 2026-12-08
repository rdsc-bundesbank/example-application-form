import { test, expect, type Page, type TestInfo } from '@playwright/test';
import { APP, openFirstDatasetModal } from './fixtures';

/**
 * Visual overview: walks through the main states of the form and attaches a
 * full-page screenshot of each one to the HTML report (`npx playwright show-report`,
 * or the `playwright-report` artifact in CI). These are for eyeballing, not
 * pixel comparison, so they never fail because of rendering differences.
 */

async function snapshot(page: Page, testInfo: TestInfo, name: string) {
  await testInfo.attach(`${testInfo.project.name} – ${name}`, {
    body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
    contentType: 'image/png',
  });
}

test.describe('visual overview', () => {
  test.beforeEach(async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());
    await page.goto('/');
    await expect(page.getByRole('heading', { name: APP.title })).toBeVisible();
  });

  test('empty form', async ({ page }, testInfo) => {
    await snapshot(page, testInfo, 'empty form');
  });

  test('validation errors on an empty form', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: /validate application/i }).click();
    await expect(page.getByText(/A file must be uploaded here/i).first()).toBeVisible();
    await snapshot(page, testInfo, 'validation errors');
  });

  test('researcher added', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: /add researcher/i }).click();
    await snapshot(page, testInfo, 'researcher added');
  });

  test('dataset details dialog', async ({ page }, testInfo) => {
    const modal = await openFirstDatasetModal(page, APP.firstDatasetName);
    await testInfo.attach(`${testInfo.project.name} – dataset dialog`, {
      body: await modal.screenshot({ animations: 'disabled' }),
      contentType: 'image/png',
    });
    await snapshot(page, testInfo, 'dataset dialog (page)');
  });

  test('attachment uploaded', async ({ page }, testInfo) => {
    const upload = page.locator('li', { hasText: APP.attachmentLabel }).first();
    await upload.locator('input[type="file"]').setInputFiles(APP.attachmentFile);
    await snapshot(page, testInfo, 'attachment uploaded');
  });
});
