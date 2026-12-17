import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('color-picker 覆盖 · 色板拖拽、色相分段、三位与非法十六进制', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  const trigger = page.locator('#app .u-color-picker__trigger');
  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toBeVisible();

  const sv = panel.locator('.u-color-panel__sv');
  const svBox = await sv.boundingBox();
  expect(svBox).not.toBeNull();
  await page.mouse.move(svBox!.x + svBox!.width * 0.75, svBox!.y + svBox!.height * 0.25);
  await page.mouse.down();
  await page.mouse.move(svBox!.x + svBox!.width * 0.3, svBox!.y + svBox!.height * 0.7, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(trigger.locator('.u-color-picker__value')).not.toHaveText('#5e6ad2');
  await captureStep(page, testInfo, '06-sv-drag', {
    selector: '.u-color-panel__sv',
    kind: 'focus',
  });

  const hue = panel.locator('.u-color-panel__hue-input');
  const hueBox = await hue.boundingBox();
  expect(hueBox).not.toBeNull();
  for (const fraction of [0.08, 0.28, 0.44, 0.6, 0.76, 0.95]) {
    await hue.click({
      position: { x: hueBox!.width * fraction, y: hueBox!.height / 2 },
    });
  }
  await expect(hue).not.toHaveValue('0');

  const hex = panel.locator('.u-color-panel__hex');
  const currentColor = (await trigger.locator('.u-color-picker__value').textContent()) ?? '';
  await hex.fill('oops');
  await hex.press('Enter');
  await expect(hex).toHaveValue(currentColor.trim());

  await hex.fill('#abc');
  await hex.press('Enter');
  await expect(trigger).toContainText('#aabbcc');
  await captureStep(page, testInfo, '07-hex-3digit', {
    selector: '.u-color-picker__trigger',
    kind: 'after',
  });

  await hex.focus();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();

  await trigger.click();
  await expect(panel).toBeVisible();
  const viewport = page.viewportSize();
  await page.mouse.click((viewport?.width ?? 1280) - 8, (viewport?.height ?? 720) - 8);
  await expect(panel).toBeHidden();

  expect(errors).toEqual([]);
});

test('color-picker 覆盖 · 非法初始值与实例暴露', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/?demo=coverage');
  const invalid = page.locator('#invalid-picker .u-color-picker__trigger');
  await expect(invalid).toContainText('red');
  await invalid.click();
  const invalidPanel = page.getByRole('dialog');
  await expect(invalidPanel).toBeVisible();
  const invalidHex = invalidPanel.locator('.u-color-panel__hex');
  await invalidHex.fill('oops');
  await invalidHex.press('Enter');
  await expect(invalidHex).toHaveValue('red');
  await page.keyboard.press('Escape');
  await expect(invalidPanel).toBeHidden();
  await page.locator('#picker-invalid-value').click();
  await expect(invalid).toContainText('blue');
  await page.locator('#picker-normalize').click();
  await expect(page.locator('#picker-normalize-output')).toHaveText('#aabbcc|oops|');
  await page.locator('#picker-read').click();
  await expect(page.locator('#picker-exposed')).toHaveText('popover');
  await page.locator('#picker-open').click();
  await expect(page.locator('.u-color-panel')).toBeVisible();
  await captureStep(page, testInfo, '08-expose-open', {
    selector: '#expose-picker .u-color-picker__trigger',
    kind: 'focus',
  });
  await page.locator('#picker-close').click();
  await expect(page.locator('.u-color-panel')).toBeHidden();

  expect(errors).toEqual([]);
});
