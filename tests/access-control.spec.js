// FR-08: role-based access control and partner data segregation
const { test, expect } = require('@playwright/test');
const { openApp, switchUser, saveRecord } = require('./helpers');

const visibleTabs = (page) => page.$$eval('.tab', (tabs) => tabs.filter((t) => !t.hidden).map((t) => t.dataset.view));

test.describe('Role-based access and data segregation', () => {
  test('TC-RBAC-01 a field officer only sees data entry and records', async ({ page }) => {
    await openApp(page, 'fo_shapla');
    expect(await visibleTabs(page)).toEqual(['entry', 'records']);
  });

  for (const view of ['audit', 'dashboard', 'report']) {
    test(`TC-RBAC-02 a field officer opening #${view} directly is denied`, async ({ page }) => {
      await openApp(page, 'fo_shapla', view);
      await expect(page.locator('#denied')).toBeVisible();
      await expect(page.locator(`#view-${view}`)).toBeHidden();
    });
  }

  test('TC-RBAC-03 a partner manager cannot see another partner\'s records', async ({ page }) => {
    await openApp(page, 'pm_shapla', 'entry');
    await saveRecord(page);                                   // Shapla record R-1
    await switchUser(page, 'pm_padma');
    await saveRecord(page, { district: 'Sylhet' });           // Padma record R-2
    await page.click('[data-view="records"]');
    await expect(page.locator('#records-table tbody tr')).toHaveCount(1);
    await expect(page.locator('#records-table tbody tr[data-id="R-1"]')).toHaveCount(0);
  });

  test('TC-RBAC-04 the partner report only includes the partner\'s own data', async ({ page }) => {
    await openApp(page, 'pm_shapla', 'entry');
    await saveRecord(page, { male: '10', female: '10' });     // Shapla, 20
    await switchUser(page, 'pm_padma');
    await saveRecord(page, { male: '5', female: '5' });       // Padma, 10
    await page.click('[data-view="report"]');
    await expect(page.locator('#report-table tbody tr')).toHaveCount(1);
    await expect(page.locator('#report-total')).toHaveText('10');
  });

  test('TC-RBAC-06 a partner manager can edit records their field officer created, but not another partner\'s', async ({ page }) => {
    await openApp(page, 'fo_shapla', 'entry');
    await saveRecord(page);                                   // R-1 by Shapla field officer
    await switchUser(page, 'pm_padma');
    await page.click('[data-view="records"]');
    await expect(page.locator('#records-table tbody tr[data-id="R-1"]')).toHaveCount(0);
    await switchUser(page, 'pm_shapla');
    await page.click('[data-view="records"]');
    await page.click('#records-table tbody tr[data-id="R-1"] button.edit');
    await page.fill('#female', '20');
    await page.click('#submit');
    await expect(page.locator('#message')).toHaveText('Record R-1 updated.');
  });

  test('TC-RBAC-05 a programme manager sees all partners but cannot enter or edit data', async ({ page }) => {
    await openApp(page, 'pm_shapla', 'entry');
    await saveRecord(page);
    await switchUser(page, 'pm_padma');
    await saveRecord(page, { district: 'Sylhet' });
    await switchUser(page, 'prog_mgr');
    expect(await visibleTabs(page)).toEqual(['records', 'dashboard', 'report', 'audit']);
    await page.click('[data-view="records"]');
    await expect(page.locator('#records-table tbody tr')).toHaveCount(2);
    await expect(page.locator('#records-table button.edit')).toHaveCount(0);
  });
});
