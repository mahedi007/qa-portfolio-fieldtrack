const { expect } = require('@playwright/test');

/** Local date as YYYY-MM-DD, offset by a number of days from today. */
function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Open the app with clean data, signed in as the given demo user. */
async function openApp(page, user = 'fo_shapla', view = '') {
  await page.goto('/');
  await page.evaluate((u) => { localStorage.clear(); localStorage.setItem('ft_user', u); }, user);
  await page.goto('/' + (view ? '#' + view : ''));
  await page.reload();
}

async function switchUser(page, user) {
  await page.selectOption('#user', user);
}

const VALID = {
  date: isoDate(-1),
  district: 'Dhaka',
  activity: 'Training',
  male: '10',
  female: '15',
  phone: '',
  notes: '',
};

/** Fill the data-entry form. Any field set to undefined keeps the valid default. */
async function fillRecord(page, overrides = {}) {
  const r = { ...VALID, ...overrides };
  await page.click('[data-view="entry"]');
  await page.fill('#date', r.date);
  await page.selectOption('#district', r.district);
  await page.selectOption('#activity', r.activity);
  await page.fill('#male', r.male);
  await page.fill('#female', r.female);
  await page.fill('#phone', r.phone);
  await page.fill('#notes', r.notes);
}

async function saveRecord(page, overrides = {}) {
  await fillRecord(page, overrides);
  await page.click('#submit');
}

/** Error messages currently shown, keyed by field name. */
async function errorsByField(page) {
  return page.$$eval('#errors li', (lis) => lis.map((li) => li.dataset.field));
}

async function expectSavedWithoutErrors(page) {
  await expect(page.locator('#errors li')).toHaveCount(0);
  await expect(page.locator('#message')).toContainText('saved', { ignoreCase: true });
}

module.exports = { isoDate, openApp, switchUser, VALID, fillRecord, saveRecord, errorsByField, expectSavedWithoutErrors };
