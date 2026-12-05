// FR-07: every create, change and sync is captured in the audit trail
const { test, expect } = require('@playwright/test');
const { openApp, switchUser, saveRecord } = require('./helpers');

async function openAudit(page) {
  await switchUser(page, 'prog_mgr');
  await page.click('[data-view="audit"]');
}

async function editRecord(page, id, changes) {
  await page.click('[data-view="records"]');
  await page.click(`#records-table tbody tr[data-id="${id}"] button.edit`);
  for (const [field, value] of Object.entries(changes)) await page.fill('#' + field, value);
  await page.click('#submit');
}

test.describe('Audit trail', () => {
  test.beforeEach(async ({ page }) => { await openApp(page, 'fo_shapla', 'entry'); });

  test('TC-AUD-01 creating a record is logged with user and action', async ({ page }) => {
    await saveRecord(page);
    await openAudit(page);
    const entry = page.locator('#audit-table tbody tr[data-record="R-1"][data-action="CREATE"] td');
    await expect(entry.nth(1)).toHaveText('Field Officer (Shapla)');
    await expect(entry.nth(4)).toHaveText('total: 25');
  });

  test('TC-AUD-02 changing participant numbers is logged with old and new values', async ({ page }) => {
    await saveRecord(page, { male: '10', female: '15' });
    await editRecord(page, 'R-1', { male: '20' });
    await openAudit(page);
    const changes = page.locator('#audit-table tbody tr[data-record="R-1"][data-action="UPDATE"] td').nth(4);
    await expect(changes).toContainText('male: 10 → 20');
    await expect(changes).toContainText('total: 25 → 35');
  });

  test('TC-AUD-03 changing notes is logged [known defect BUG-003]', async ({ page }) => {
    test.fail(true, 'BUG-003: edits to the notes field are not written to the audit trail');
    await saveRecord(page, { notes: 'Venue: school hall' });
    await editRecord(page, 'R-1', { notes: 'Venue: union parishad office' });
    await openAudit(page);
    await expect(page.locator('#audit-table tbody tr[data-record="R-1"][data-action="UPDATE"]')).toHaveCount(1);
  });

  test('TC-AUD-04 sync and sync conflicts are logged', async ({ page, context }) => {
    await saveRecord(page);                           // R-1 online
    await context.setOffline(true);
    await saveRecord(page);                           // R-2 duplicate
    await saveRecord(page, { district: 'Sylhet' });  // R-3
    await context.setOffline(false);
    await page.click('#sync');
    await openAudit(page);
    await expect(page.locator('#audit-table tbody tr[data-record="R-2"][data-action="SYNC_CONFLICT"]')).toHaveCount(1);
    await expect(page.locator('#audit-table tbody tr[data-record="R-3"][data-action="SYNC"]')).toHaveCount(1);
  });
});
