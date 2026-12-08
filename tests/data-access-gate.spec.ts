import { test, expect, type Page, type TestInfo } from '@playwright/test';
import { answerPublication, chooseAccessReason } from './fixtures';

/**
 * Data access is a knock-out gate: data is only provided for research that
 * benefits the public or the scientific community. An ineligible purpose shows
 * a red alert and greys out (disables) the rest of the application.
 */

const DISABLED_NOTICE = 'The rest of the application is disabled until the condition above is resolved.';

/** The sections below the gate, rendered in a disabled <fieldset> while blocked. */
function restOfForm(page: Page) {
  return page.locator('fieldset', { hasText: 'Project title' });
}

async function expectBlocked(page: Page, message: string | RegExp) {
  await expect(page.locator('.alert-danger', { hasText: message })).toBeVisible();
  await expect(page.locator('.alert-warning', { hasText: DISABLED_NOTICE })).toBeVisible();
  await expect(restOfForm(page)).toBeDisabled();
  await expect(page.locator('[name="project_title"]')).toBeDisabled();
  await expect(page.getByRole('button', { name: /add researcher/i })).toBeDisabled();
}

async function expectOpen(page: Page) {
  await expect(page.locator('.alert-danger')).toHaveCount(0);
  await expect(page.getByText(DISABLED_NOTICE)).toHaveCount(0);
  await expect(restOfForm(page)).toBeEnabled();
  await expect(page.locator('[name="project_title"]')).toBeEditable();
}

async function snapshot(page: Page, testInfo: TestInfo, name: string) {
  await testInfo.attach(`${testInfo.project.name} – ${name}`, {
    body: await page.screenshot({ animations: 'disabled' }),
    contentType: 'image/png',
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the form is open before a reason is chosen', async ({ page }) => {
  await expectOpen(page);
});

const INELIGIBLE = [
  { reason: /Commercial product development/, message: 'Data access cannot be granted for commercial use.' },
  {
    reason: /Internal or operational reporting/,
    message: 'Data access cannot be granted for internal or operational purposes.',
  },
];

for (const { reason, message } of INELIGIBLE) {
  test(`"${reason.source}" shows a red alert and greys out the form`, async ({ page }, testInfo) => {
    await chooseAccessReason(page, reason);
    await expectBlocked(page, message);
    await snapshot(page, testInfo, `${reason.source} (blocked)`);
  });
}

test('choosing an eligible reason again unlocks the form', async ({ page }, testInfo) => {
  await chooseAccessReason(page, /Commercial product development/);
  await expectBlocked(page, 'Data access cannot be granted for commercial use.');

  await chooseAccessReason(page, /PhD thesis/);
  await answerPublication(page, 'Yes');
  await expectOpen(page);
  await snapshot(page, testInfo, 'PhD thesis (open again)');
});

test('academic research must commit to publishing its results', async ({ page }, testInfo) => {
  await chooseAccessReason(page, /Academic research/);
  // An info note (not an error) reminds the applicant of the obligation.
  await expect(
    page.locator('.alert', { hasText: 'You must make your results available to the scientific community.' }),
  ).toBeVisible();

  await answerPublication(page, 'No');
  await expectBlocked(page, /You must make your research results available to the scientific community/);
  await snapshot(page, testInfo, 'academic research, not published (blocked)');

  await answerPublication(page, 'Yes');
  await expectOpen(page);
});
