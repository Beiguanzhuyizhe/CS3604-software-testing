// requirements: REQ-2.3, REQ-2.8
import { test, expect } from '@playwright/test';
import { openHome, installClock, searchFlights, field, button, dialog } from '../baseline/helpers';

test('Team 19: monthly fare picker must also disable the past departure date', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await field(page, 'Departure date').click();
  await expect(button(page, '2026-07-18')).toBeDisabled();
  await button(page, '2026-07-21').click();
  await searchFlights(page);
  await button(page, 'More dates').click();
  const past = button(dialog(page, 'Monthly fares'), '2026-07-18');
  await expect(past).toBeVisible();
  console.log(JSON.stringify({ businessDate: '2026-07-19', pastDate: '2026-07-18', monthlyDisabled: await past.isDisabled() }));
  await page.screenshot({ path: testInfo.outputPath('after.png'), fullPage: true });
  await expect(past, 'The alternate departure picker must preserve the past-date restriction').toBeDisabled();
});
