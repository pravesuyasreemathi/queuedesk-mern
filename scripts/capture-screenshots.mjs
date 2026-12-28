import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

await mkdir('docs/screenshots', { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
    deviceScaleFactor: 1,
  });
  await page.goto('http://127.0.0.1:5173');
  await page.locator('tbody tr').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'docs/screenshots/ticket-queue.png', fullPage: true });
  await page.locator('.ticket-subject').first().click();
  await page.locator('.detail-title h3').waitFor();
  await page.screenshot({ path: 'docs/screenshots/ticket-detail.png', fullPage: false });
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  await page.screenshot({ path: 'docs/screenshots/overview.png', fullPage: true });
  await page.getByRole('button', { name: 'Explore your tickets' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/screenshots/mobile-queue.png', fullPage: true });
  console.log('Saved four application screenshots to docs/screenshots/.');
} finally {
  await browser.close();
}
