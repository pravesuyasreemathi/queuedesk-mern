import { test, expect } from '@playwright/test';

test('complete ticket lifecycle: create, edit, note, resolve, search, and delete', async ({
  page,
}) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Support tickets.' })).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(8);
  await page.getByRole('button', { name: 'New ticket', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Subject', { exact: true }).fill('Browser test: export needs attention');
  await dialog
    .getByLabel('Description', { exact: true })
    .fill('The report export is missing the most recent records.');
  await dialog.getByLabel('Requester name', { exact: true }).fill('Test Requester');
  await dialog.getByLabel('Requester email', { exact: true }).fill('requester@example.com');
  await dialog.getByLabel('Assignee (optional)', { exact: true }).fill('Jamie Chen');
  await dialog.getByLabel('Priority', { exact: true }).selectOption('high');
  await dialog.getByRole('button', { name: 'Create ticket', exact: true }).click();
  await expect(
    dialog.getByRole('heading', { name: 'Browser test: export needs attention', exact: true }),
  ).toBeVisible();
  await dialog.getByLabel('Status', { exact: true }).selectOption('in_progress');
  await expect(dialog.getByText('Status changed to In progress', { exact: true })).toBeVisible();
  await dialog.getByLabel('Add an internal note').fill('Reproduced the problem and investigating.');
  await dialog.getByRole('button', { name: 'Add note', exact: true }).click();
  await expect(
    dialog.getByText('Reproduced the problem and investigating.', { exact: true }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Edit ticket', exact: true }).click();
  await dialog.getByLabel('Subject', { exact: true }).fill('Browser test: export fixed');
  await dialog.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(
    dialog.getByRole('heading', { name: 'Browser test: export fixed', exact: true }),
  ).toBeVisible();
  await dialog.getByLabel('Status', { exact: true }).selectOption('resolved');
  await expect(dialog.getByText('Status changed to Resolved', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('searchbox', { name: 'Search tickets' }).fill('Browser test: export fixed');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody tr').getByText('Resolved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Browser test: export fixed/ })).toBeVisible();
  await page.getByRole('button', { name: /Browser test: export fixed/ }).click();
  await dialog.getByRole('button', { name: 'Delete ticket', exact: true }).click();
  await dialog.getByRole('button', { name: 'Keep ticket', exact: true }).click();
  await expect(
    dialog.getByRole('heading', { name: 'Browser test: export fixed', exact: true }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Delete ticket', exact: true }).click();
  await dialog.getByRole('button', { name: 'Delete permanently', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await page.getByRole('searchbox', { name: 'Search tickets' }).fill('Browser test: export fixed');
  await expect(page.getByRole('heading', { name: 'No tickets match your filters' })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('filters, pagination, overview navigation, and empty states work', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('tbody tr')).toHaveCount(8);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('Page 2 of 2', { exact: true })).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(4);
  await page.getByRole('button', { name: 'Previous page' }).click();
  await page.getByLabel('Filter by priority').selectOption('urgent');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody').getByText('Urgent', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByLabel('Filter by category').selectOption('Billing');
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('searchbox').fill('no-ticket-matches-this-query');
  await expect(page.getByRole('heading', { name: 'No tickets match your filters' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('tbody tr')).toHaveCount(8);
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Workspace overview.' })).toBeVisible();
  await page.getByRole('button', { name: 'Explore your tickets' }).click();
  await expect(page.getByRole('heading', { name: 'Support tickets.' })).toBeVisible();
});

test('mobile navigation, form validation, keyboard close, and layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('tbody tr')).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('button', { name: 'Overview', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Workspace overview.' })).toBeVisible();
  await page.getByRole('button', { name: 'New ticket', exact: true }).click();
  await page.getByRole('button', { name: 'Create ticket', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(
    await page
      .getByLabel('Subject', { exact: true })
      .evaluate((input) => input.validity.valueMissing),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('shows server errors and recovers after retry', async ({ page }) => {
  await page.route('**/api/tickets?*', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: { message: 'The database is temporarily unavailable.' } }),
    }),
  );
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('The database is temporarily unavailable.');
  await page.unroute('**/api/tickets?*');
  await page.getByRole('alert').getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('tbody tr')).toHaveCount(8);
  await expect(page.getByRole('alert')).not.toBeVisible();
});
