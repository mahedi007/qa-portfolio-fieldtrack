// FR-05: indicator (achievement-to-target) calculation; FR-06: report reconciliation
const { test, expect } = require('@playwright/test');
const { openApp, switchUser, saveRecord, isoDate } = require('./helpers');

const districtRow = (page, d) => page.locator(`#dashboard-table tbody tr[data-district="${d}"] td`);

/** Save records as the Shapla field officer, then open the indicators as the programme manager. */
async function seedAndOpenDashboard(page, records) {
  await openApp(page, 'fo_shapla', 'entry');
  for (const [i, r] of records.entries()) await saveRecord(page, { date: isoDate(-1 - i), ...r });
  await switchUser(page, 'prog_mgr');
  await page.click('[data-view="dashboard"]');
}

test.describe('Indicator calculations', () => {
  test('TC-CALC-01 achievement = achieved / target x 100, to one decimal place', async ({ page }) => {
    await seedAndOpenDashboard(page, [{ district: 'Dhaka', male: '70', female: '80' }]);   // 150 of 200
    await expect(districtRow(page, 'Dhaka').nth(2)).toHaveText('150');
    await expect(districtRow(page, 'Dhaka').nth(3)).toHaveText('75.0%');
    await expect(districtRow(page, 'Dhaka').nth(4)).toHaveText('On track');
  });

  // Status thresholds: On track >= 75%, At risk 50-74.9%, Off track < 50%
  for (const [district, total, pct, status] of [
    ['Sylhet', 113, '75.3%', 'On track'],
    ['Sylhet', 112, '74.7%', 'At risk'],
    ['Rangpur', 50, '50.0%', 'At risk'],
    ['Rangpur', 49, '49.0%', 'Off track'],
  ]) {
    test(`TC-CALC-02 ${district} with ${total} participants shows ${pct} (${status})`, async ({ page }) => {
      await seedAndOpenDashboard(page, [{ district, male: String(total), female: '0' }]);
      await expect(districtRow(page, district).nth(3)).toHaveText(pct);
      await expect(districtRow(page, district).nth(4)).toHaveText(status);
    });
  }

  test('TC-CALC-03 pending (unsynced) records are not counted', async ({ page, context }) => {
    await openApp(page, 'fo_shapla', 'entry');
    await saveRecord(page, { district: 'Dhaka', male: '50', female: '50' });               // synced, 100
    await context.setOffline(true);
    await saveRecord(page, { district: 'Dhaka', date: isoDate(-2), male: '20', female: '0' }); // pending, 20
    await context.setOffline(false);
    await switchUser(page, 'prog_mgr');
    await page.click('[data-view="dashboard"]');
    await expect(districtRow(page, 'Dhaka').nth(2)).toHaveText('100');
  });

  test('TC-CALC-04 a district with no target shows N/A [known defect BUG-002]', async ({ page }) => {
    test.fail(true, 'BUG-002: a zero target produces "Infinity%" instead of N/A');
    await seedAndOpenDashboard(page, [{ district: 'Khulna', male: '10', female: '10' }]);
    await expect(districtRow(page, 'Khulna').nth(3)).toHaveText('N/A');
  });
});

test.describe('Report reconciliation', () => {
  test('TC-REP-01 report totals reconcile with the submitted records', async ({ page }) => {
    await openApp(page, 'pm_shapla', 'entry');
    await saveRecord(page, { male: '12', female: '8' });                                    // 20
    await saveRecord(page, { district: 'Sylhet', male: '30', female: '25' });               // 55
    await switchUser(page, 'pm_padma');
    await saveRecord(page, { district: 'Rangpur', male: '7', female: '9' });                // 16
    await switchUser(page, 'prog_mgr');
    await page.click('[data-view="records"]');
    const totals = await page.$$eval('#records-table tbody tr', (rows) => rows.map((r) => Number(r.cells[7].textContent)));
    await page.click('[data-view="report"]');
    await expect(page.locator('#report-records')).toHaveText(String(totals.length));
    await expect(page.locator('#report-total')).toHaveText(String(totals.reduce((a, b) => a + b, 0)));
    await expect(page.locator('#report-total')).toHaveText('91');
  });

  test('TC-REP-02 editing a record updates the report total', async ({ page }) => {
    await openApp(page, 'pm_shapla', 'entry');
    await saveRecord(page, { male: '10', female: '10' });
    await page.click('[data-view="records"]');
    await page.click('#records-table tbody tr[data-id="R-1"] button.edit');
    await page.fill('#male', '30');
    await page.click('#submit');
    await page.click('[data-view="report"]');
    await expect(page.locator('#report-total')).toHaveText('40');
  });
});
