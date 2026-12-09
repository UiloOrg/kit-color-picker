import { expect, test } from '@playwright/test';

import {
  captureFor,
  checkLayout,
  checkSpecial,
  checkTouchAndFont,
  hasFontAudit,
  hasSpecialAudit,
  hasTouchAudit,
  openMobilePage,
} from '../../../../../tests/mobile/audit';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
});

test('移动端 · 布局：无横向溢出', async ({ page }, testInfo) => {
  await openMobilePage(expect, page);
  await checkLayout(expect, page, 'color-picker');
  await captureFor(page, testInfo, '.u-color-picker', '01-layout');
});

test('移动端 · 触控与输入字号：≥44px / ≥16px', async ({ page }, testInfo) => {
  test.skip(
    !hasTouchAudit('color-picker') && !hasFontAudit('color-picker'),
    '该组件不包含可交互控件或输入',
  );
  await openMobilePage(expect, page);
  await checkTouchAndFont(expect, page, 'color-picker');
  await captureFor(page, testInfo, '.u-color-picker', '02-touch');
});

test('移动端 · 组件专项行为', async ({ page }, testInfo) => {
  test.skip(!hasSpecialAudit('color-picker'), '该组件无移动端专项行为');
  await openMobilePage(expect, page);
  await checkSpecial(expect, page, 'color-picker');
  await captureFor(page, testInfo, '.u-color-picker', '03-special');
});

test('移动端抽屉使用统一底部操作', async ({ page }) => {
  await openMobilePage(expect, page);
  await page.locator('.u-color-picker__trigger').first().click();
  await expect(page.locator('[data-uilo-drawer-action="cancel"]')).toBeVisible();
  await expect(page.locator('[data-uilo-drawer-action="confirm"]')).toBeVisible();
});

test.describe('Android 平板', () => {
  test.use({ viewport: { width: 800, height: 1280 }, hasTouch: true });

  test('平板触屏仍使用底部面板', async ({ page }, testInfo) => {
    await openMobilePage(expect, page);
    await page.locator('.u-color-picker__trigger').first().click();
    const panel = page.locator('.u-popup.u-popup--bottom').first();
    await expect(panel).toBeVisible();
    const bottom = await panel.evaluate((element) => element.getBoundingClientRect().bottom);
    expect(Math.abs(bottom - 1280)).toBeLessThanOrEqual(2);
    await captureFor(page, testInfo, '.u-popup.u-popup--bottom', '04-tablet-sheet');
  });
});
