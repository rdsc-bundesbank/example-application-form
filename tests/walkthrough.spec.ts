import { test, expect, type Page } from '@playwright/test';
import { APP, answerPublication, chooseAccessReason, openFirstDatasetModal } from './fixtures';

/**
 * End-to-end walkthrough: fills in a complete application the way a researcher
 * would, validates it and downloads it. Each part of the form is a named step,
 * and the run is recorded as a video, so the HTML report shows the whole flow
 * in action. Slowed down a little so the video is easy to follow.
 */
test.use({ launchOptions: { slowMo: 150 } });

/** Uploads a dummy PDF into the document row whose label matches `label`. */
async function upload(page: Page, label: RegExp) {
  const row = page.locator('li', { hasText: label }).first();
  await row.locator('input[type="file"]').setInputFiles(APP.attachmentFile);
}

test('fill in, validate and download a complete application', async ({ page }) => {
  test.slow(); // slowMo makes this run longer than the default timeout allows.
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: APP.title })).toBeVisible();

  await test.step('an empty form shows what is missing', async () => {
    await page.getByRole('button', { name: /validate application/i }).click();
    await expect(page.getByText(/The form contains \d+ validation errors/i)).toBeVisible();
  });

  await test.step('choose a data access reason', async () => {
    await chooseAccessReason(page, /Academic research/);
    // Academic research must commit to publishing its results.
    await answerPublication(page, 'Yes');
    await expect(page.getByText('Select an eligible data access reason')).toHaveCount(0);
  });

  await test.step('describe the project', async () => {
    await page.locator('[name="project_title"]').fill('Firm investment after the 2008 crisis');
    await page
      .locator('[name="project_goal"]')
      .fill('Study how access to credit shaped firm investment between 2005 and 2015.');
    await page
      .locator('[name="research_questions"]')
      .fill('Did credit constraints reduce investment?\nWhich sectors recovered first?');
  });

  await test.step('add the submitting researcher', async () => {
    await page.locator('[name="authors.0.first_name"]').fill('Ada');
    await page.locator('[name="authors.0.surname"]').fill('Example');
    await page.locator('[name="authors.0.email"]').fill('ada@example.org');
    const department = page.locator('[name="authors.0.department"]');
    if (await department.isVisible()) {
      // Internal researchers (internal mode) give their department...
      await department.fill('Research Data Centre');
    } else {
      // ...external researchers their institution and country.
      await page.locator('[name="authors.0.institution_name"]').fill('Example University');
      const author = page.locator('.card', { hasText: 'Submitting author' }).last();
      await author.locator('input[id^="react-select"]').first().click();
      await page.keyboard.type('Germany');
      await page.keyboard.press('Enter');
      await expect(page.getByText('Country is required')).toHaveCount(0);
    }
  });

  await test.step('select a dataset and justify it', async () => {
    const modal = await openFirstDatasetModal(page, APP.firstDatasetName);
    const parts = modal.locator('input[type="checkbox"]');
    if (await parts.count()) {
      await parts.first().click({ force: true });
    }
    await modal.locator('textarea').first().fill('Firm-level investment is the core outcome variable.');
    await modal.getByRole('button', { name: /save selection/i }).click();
    await expect(modal).toBeHidden();
    await expect(page.getByText(/1 of \d+ datasets selected/i)).toBeVisible();
  });

  await test.step('upload the supporting documents', async () => {
    await upload(page, APP.attachmentLabel);
    // A CV is only required for external researchers.
    if (await page.locator('li', { hasText: /Curriculum vitae/i }).count()) {
      await upload(page, /Curriculum vitae/i);
    }
  });

  await test.step('validate: no errors left', async () => {
    await page.getByRole('button', { name: /validate application/i }).click();
    await expect(page.getByText(/The form contains \d+ validation errors/i)).toHaveCount(0);
    await expect(page.locator('.invalid-feedback:visible')).toHaveCount(0);
  });

  await test.step('download the application', async () => {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /download application/i }).click();
    expect((await download).suggestedFilename()).toMatch(/\.zip$/);
  });
});
