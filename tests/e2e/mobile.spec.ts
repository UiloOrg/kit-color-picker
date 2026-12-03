import { expect, test } from '@playwright/test';

import { runMobileAudit } from '../../../../../tests/mobile/audit';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
});

test('移动端适配：color-picker', async ({ page }, testInfo) => {
  await runMobileAudit(expect, page, testInfo, 'color-picker', { selector: '.u-color-picker' });
});
