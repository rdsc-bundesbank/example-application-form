import JSZip from 'jszip';
import { expect, type Page, type Locator } from '@playwright/test';

/**
 * Per-application constants. The spec files are identical across the example and
 * the app — only this file differs, so the suites stay mirrored.
 */
export const APP = {
  /** ContentPack.appId stamped into every export manifest. */
  appId: 'research-form-example',
  /** branding.title rendered as the page <h1>. */
  title: 'Research Data Application',
  attachmentLabel: /Research proposal/i,
  attachmentFile: {
    name: 'proposal.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\n'),
  },
  firstDatasetName: /Firm Register/,
};

/** Builds an application ZIP in-memory with an optional provenance manifest. */
export async function makeApplicationZip(manifestAppId?: string): Promise<Buffer> {
  const zip = new JSZip();
  zip.file('application.json', JSON.stringify({}));
  if (manifestAppId) {
    zip.file(
      'manifest.json',
      JSON.stringify({ appId: manifestAppId, createdAt: new Date().toISOString() }),
    );
  }
  return zip.generateAsync({ type: 'nodebuffer' });
}

/** The import drag-and-drop zone's hidden file input (ApplicationImport). */
export function importInput(page: Page): Locator {
  return page.locator('input[type="file"][accept*="zip"]');
}

/**
 * Opens the dataset-details dialog for the first dataset by clicking its row
 * checkbox (the engine DatasetTable opens the dialog on select). Returns the
 * visible modal locator.
 */
export async function openFirstDatasetModal(page: Page, rowText?: RegExp): Promise<Locator> {
  const rows = rowText ? page.locator('table tbody tr', {hasText: rowText}) : page.locator('table tbody tr');
  const checkbox = rows.locator('input[type="checkbox"], .custom-checkbox-input').first();
  await checkbox.click({ force: true });
  const modal = page.locator('.modal.show');
  await expect(modal).toBeVisible();
  return modal;
}

/** Chooses a reason in the "Data access" dropdown (react-select) by its label. */
export async function chooseAccessReason(page: Page, reason: RegExp): Promise<void> {
  await page.locator('.card', { hasText: 'Data access' }).first().locator('input[id^="react-select"]').click();
  await page.getByRole('option', { name: reason }).click();
}

/** Answers "Do you intend to make the research results available...?" (Yes/No). */
export async function answerPublication(page: Page, answer: 'Yes' | 'No'): Promise<void> {
  await page
    .locator('.form-check', { has: page.getByText(answer, { exact: true }) })
    .locator('input[type="radio"]')
    .check();
}
