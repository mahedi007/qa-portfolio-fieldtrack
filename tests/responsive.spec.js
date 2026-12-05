// NFR-02: usable on mobile screens. Regression test for BUG-004 (fixed).
const { test, expect } = require('@playwright/test');
const { openApp, saveRecord } = require('./helpers');

test.describe('Responsive layout', () => {
  test('TC-UI-01 the page never scrolls sideways and the Edit button stays reachable [regression BUG-004]', async ({ page }) => {
    await openApp(page, 'fo_shapla', 'entry');
    await saveRecord(page);
    await page.click('[data-view="records"]');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const edit = page.locator('#records-table tbody tr[data-id="R-1"] button.edit');
    await edit.scrollIntoViewIfNeeded();
    await expect(edit).toBeInViewport();
    await edit.click();
    await expect(page.locator('#form-title')).toHaveText('Edit record R-1');
  });
});

test('TC-UI-02 navigation tab labels are readable (contrast at least 4.5:1) [regression BUG-005]', async ({ page }) => {
  await openApp(page, 'fo_shapla', 'records');
  const ratios = await page.$$eval('.tab:not([hidden])', (tabs) => {
    const lum = (rgb) => {
      const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bgOf = (el) => { while (el) { const c = getComputedStyle(el).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; el = el.parentElement; } return 'rgb(255,255,255)'; };
    return tabs.map((t) => { const a = lum(getComputedStyle(t).color), b = lum(bgOf(t)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); });
  });
  for (const r of ratios) expect(r).toBeGreaterThanOrEqual(4.5);
});
