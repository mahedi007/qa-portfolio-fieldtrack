// FR-04: offline data capture, synchronisation and conflict handling
const { test, expect } = require('@playwright/test');
const { openApp, saveRecord } = require('./helpers');

const row = (page, id) => page.locator(`#records-table tbody tr[data-id="${id}"]`);

test.describe('Offline capture and sync', () => {
  test.beforeEach(async ({ page }) => { await openApp(page, 'fo_shapla', 'entry'); });

  test('TC-OFF-01 a record saved online is synced immediately', async ({ page }) => {
    await saveRecord(page);
    await expect(page.locator('#pending-count')).toHaveText('0');
    await page.click('[data-view="records"]');
    await expect(row(page, 'R-1').locator('td').nth(8)).toHaveText('Synced');
  });

  test('TC-OFF-02 a record saved offline is queued as pending', async ({ page, context }) => {
    await context.setOffline(true);
    await expect(page.locator('#net-status')).toHaveText('Offline');
    await saveRecord(page);
    await expect(page.locator('#message')).toContainText('Saved offline');
    await expect(page.locator('#pending-count')).toHaveText('1');
    await expect(page.locator('#sync')).toBeDisabled();
    await page.click('[data-view="records"]');
    await expect(row(page, 'R-1').locator('td').nth(8)).toHaveText('Pending');
  });

  test('TC-OFF-03 pending records sync when the connection returns', async ({ page, context }) => {
    await context.setOffline(true);
    await saveRecord(page);
    await context.setOffline(false);
    await expect(page.locator('#sync')).toBeEnabled();
    await page.click('#sync');
    await expect(page.locator('#message')).toContainText('Synced 1 record(s).');
    await expect(page.locator('#pending-count')).toHaveText('0');
    await page.click('[data-view="records"]');
    await expect(row(page, 'R-1').locator('td').nth(8)).toHaveText('Synced');
  });

  test('TC-OFF-04 an offline duplicate is flagged as a conflict, not synced', async ({ page, context }) => {
    await saveRecord(page);                       // R-1 synced online
    await context.setOffline(true);
    await saveRecord(page);                       // R-2 same date, district, activity and partner
    await context.setOffline(false);
    await page.click('#sync');
    await expect(page.locator('#message')).toContainText('1 record(s) need review');
    await page.click('[data-view="records"]');
    await expect(row(page, 'R-2').locator('td').nth(8)).toHaveText('Conflict');
  });

  test('TC-OFF-05 several offline records sync together', async ({ page, context }) => {
    await context.setOffline(true);
    await saveRecord(page, { district: 'Dhaka' });
    await saveRecord(page, { district: 'Sylhet' });
    await saveRecord(page, { district: 'Rangpur' });
    await expect(page.locator('#pending-count')).toHaveText('3');
    await context.setOffline(false);
    await page.click('#sync');
    await expect(page.locator('#message')).toContainText('Synced 3 record(s).');
    await expect(page.locator('#pending-count')).toHaveText('0');
  });
});
