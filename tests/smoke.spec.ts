import { test, expect } from '@playwright/test';
import { APP } from './fixtures';

// The form renders on both entry points without any uncaught runtime error.
for (const path of APP.paths) {
  test(`loads ${path} and shows the form + validation bar`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(path);

    await expect(page.getByRole('heading', { name: APP.title })).toBeVisible();
    // The engine's sticky validation bar is present.
    await expect(page.getByRole('button', { name: /validate application/i })).toBeVisible();

    expect(pageErrors, pageErrors.join('\n')).toHaveLength(0);
  });
}
