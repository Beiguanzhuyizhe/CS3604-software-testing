// requirements: REQ-4.1, REQ-4.2, REQ-4.4
import { test, expect } from '@playwright/test';
import { openHome, installClock, openOrders, region, record, tab, countdownSeconds } from '../baseline/helpers';

test('Team 19: filtering orders must not reset elapsed payment countdown', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await openOrders(page, 'order_read');
  const timer = record(region(page, 'Order list'), 'CTRIP20260721001').getByRole('timer', { name: 'Time remaining' });
  await expect(timer).toBeVisible();
  const initial = await countdownSeconds(timer);
  await page.clock.fastForward(10000);
  const before = await countdownSeconds(timer);
  expect(before).toBeLessThan(initial);
  await page.screenshot({ path: testInfo.outputPath('before.png'), fullPage: true });
  await tab(page, 'Pending payment').click();
  const after = await countdownSeconds(timer);
  console.log(JSON.stringify({ initial, before, after }));
  await page.screenshot({ path: testInfo.outputPath('after.png'), fullPage: true });
  expect(after, 'Filtering the same cached order must not restore elapsed seconds').toBeLessThanOrEqual(before);
});
