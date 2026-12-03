import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('color-picker：打开、预设、十六进制与内联面板', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#app > *')).not.toHaveCount(0);

  const trigger = page.locator('#app .u-color-picker__trigger');
  await expect(trigger).toContainText('#5e6ad2');
  await captureStep(page, testInfo, '01-entry');

  const triggerBox = await trigger.boundingBox();
  const swatchBox = await trigger.locator('.u-color-picker__swatch').boundingBox();
  const chevronBox = await trigger.locator('.u-color-picker__chevron').boundingBox();
  expect(triggerBox && swatchBox && chevronBox).toBeTruthy();
  expect(swatchBox!.x - triggerBox!.x).toBeCloseTo(
    triggerBox!.x + triggerBox!.width - (chevronBox!.x + chevronBox!.width),
    0,
  );
  expect(swatchBox!.y - triggerBox!.y).toBeCloseTo(
    triggerBox!.y + triggerBox!.height - (swatchBox!.y + swatchBox!.height),
    0,
  );

  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toBeVisible();
  await captureStep(page, testInfo, '02-open');

  await panel.locator('.u-color-panel__preset').nth(1).click();
  await expect(trigger).toContainText('#0ea5e9');
  await captureStep(page, testInfo, '03-preset');

  const hex = panel.locator('.u-color-panel__hex');
  await hex.fill('#22c55e');
  await hex.press('Enter');
  await expect(trigger).toContainText('#22c55e');
  await captureStep(page, testInfo, '04-hex');

  await expect(page.locator('#inline .u-color-panel')).toBeVisible();
  await captureStep(page, testInfo, '05-inline');

  expect(errors).toEqual([]);
});
