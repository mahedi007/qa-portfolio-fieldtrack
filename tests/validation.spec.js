// FR-01 to FR-03: data capture and field-level validation
const { test, expect } = require('@playwright/test');
const { isoDate, openApp, saveRecord, errorsByField, expectSavedWithoutErrors } = require('./helpers');

test.describe('Data entry validation', () => {
  test.beforeEach(async ({ page }) => { await openApp(page, 'fo_shapla', 'entry'); });

  test('TC-VAL-01 required fields are enforced', async ({ page }) => {
    await page.click('#submit');
    const fields = await errorsByField(page);
    expect(fields).toEqual(expect.arrayContaining(['date', 'district', 'activity', 'male', 'female']));
    await expect(page.locator('#records-table tbody tr')).toHaveCount(0);
  });

  test('TC-VAL-02 a future activity date is rejected', async ({ page }) => {
    await saveRecord(page, { date: isoDate(1) });
    await expect(page.locator('#errors li[data-field="date"]')).toHaveText('Activity date cannot be in the future');
  });

  test('TC-VAL-03 today is accepted as an activity date (boundary)', async ({ page }) => {
    await saveRecord(page, { date: isoDate(0) });
    await expectSavedWithoutErrors(page);
  });

  for (const [value, ok] of [['0', true], ['500', true], ['501', false], ['-1', false]]) {
    test(`TC-VAL-04 participant count boundary: ${value} is ${ok ? 'accepted' : 'rejected'}`, async ({ page }) => {
      await saveRecord(page, { male: value, female: '5' });
      if (ok) await expectSavedWithoutErrors(page);
      else expect(await errorsByField(page)).toContain('male');
    });
  }

  test('TC-VAL-05 decimal participant counts are rejected [known defect BUG-001]', async ({ page }) => {
    test.fail(true, 'BUG-001: decimals such as 12.5 are accepted as participant counts');
    await saveRecord(page, { male: '12.5' });
    expect(await errorsByField(page)).toContain('male');
  });

  test('TC-VAL-06 non-numeric participant counts are rejected', async ({ page }) => {
    await saveRecord(page, { female: 'abc' });
    expect(await errorsByField(page)).toContain('female');
  });

  test('TC-VAL-07 total participants is calculated automatically', async ({ page }) => {
    await page.click('[data-view="entry"]');
    await page.fill('#male', '18');
    await page.fill('#female', '24');
    await expect(page.locator('#total')).toHaveValue('42');
    await expect(page.locator('#total')).toHaveAttribute('readonly', '');
  });

  test('TC-VAL-08 a record needs at least one participant', async ({ page }) => {
    await saveRecord(page, { male: '0', female: '0' });
    await expect(page.locator('#errors')).toContainText('At least one participant is required');
  });

  for (const [phone, ok] of [['01712345678', true], ['01212345678', false], ['0171234567', false], ['+8801712345678', false]]) {
    test(`TC-VAL-09 phone "${phone}" is ${ok ? 'accepted' : 'rejected'}`, async ({ page }) => {
      await saveRecord(page, { phone });
      if (ok) await expectSavedWithoutErrors(page);
      else expect(await errorsByField(page)).toContain('phone');
    });
  }

  test('TC-VAL-10 notes accept 250 characters and reject 251', async ({ page }) => {
    await saveRecord(page, { notes: 'a'.repeat(251) });
    expect(await errorsByField(page)).toContain('notes');
    await saveRecord(page, { notes: 'a'.repeat(250) });
    await expectSavedWithoutErrors(page);
  });

  test('TC-VAL-11 partner is filled from the signed-in user and cannot be changed', async ({ page }) => {
    await expect(page.locator('#partner')).toHaveValue('Shapla Foundation');
    await expect(page.locator('#partner')).toHaveAttribute('readonly', '');
  });
});
