import { test, expect } from '@playwright/test';
import { APP } from './fixtures';

// The form renders in each explicitly configured application mode without errors.
test('loads the form and shows the validation bar', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto('/');

  await expect(page.getByRole('heading', { name: APP.title })).toBeVisible();
  await expect(page.getByRole('button', { name: /validate application/i })).toBeVisible();

  expect(pageErrors, `${testInfo.project.name}: ${pageErrors.join('\n')}`).toHaveLength(0);
});
