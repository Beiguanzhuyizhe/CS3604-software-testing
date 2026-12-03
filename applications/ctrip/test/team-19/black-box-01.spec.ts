// requirements: REQ-2.3, REQ-2.4, REQ-2.8
// Business consistency oracle: an unfiltered empty route must not advertise an available fare.
import { test, expect } from '@playwright/test';
import { field, button, checkbox, radio, region, visible, heading, openHome, installClock } from '../baseline/helpers';

test.beforeEach(async ({ page }) => { await installClock(page); });

test('Team 19: calendar quotes must not contradict an empty Chengdu-Shenzhen search', async ({ page }, testInfo) => {
  await openHome(page);
  await radio(page, 'One way').check();
  await field(page, 'Cabin class').selectOption({ label: 'Economy' });
  await checkbox(page, 'Traveling with children').uncheck();
  await field(page, 'Origin').fill('Chengdu');
  await field(page, 'Destination').fill('Shenzhen');
  await field(page, 'Departure date').click();
  const departure = button(page, '2026-07-22');
  await visible(departure);
  // Do not require the known-bad ¥320 quote: hiding an unavailable quote is a valid fix.
  const calendarQuote = (await departure.innerText()).match(/[¥￥]\s*\d+(?:\.\d+)?/)?.[0] ?? null;
  await testInfo.attach('Chengdu-Shenzhen home calendar', {
    body: await page.screenshot({ fullPage: true }), contentType: 'image/png',
  });
  await departure.click();
  await expect(field(page, 'Departure date')).toHaveValue('2026-07-22');
  await button(page, 'Search flights').click();

  await heading(page, 'Flight results');
  await expect(field(page, 'Origin')).toHaveValue('Chengdu');
  await expect(field(page, 'Destination')).toHaveValue('Shenzhen');
  await expect(field(page, 'Departure date')).toHaveValue('2026-07-22');
  await expect(field(page, 'Cabin class')).toHaveValue('Economy');
  await expect(checkbox(page, 'Nonstop only')).not.toBeChecked();
  await expect(field(page, 'Airline').locator('option:checked')).toHaveText('All airlines');
  const flights = region(page, 'Flight list');
  await visible(flights);
  const flightCount = await flights.getByRole('listitem').count();
  const dateBarQuote = (await button(region(page, 'Date bar'), '2026-07-22').innerText())
    .match(/[¥￥]\s*\d+(?:\.\d+)?/)?.[0] ?? null;

  const observation = { origin: 'Chengdu', destination: 'Shenzhen', date: '2026-07-22', calendarQuote, dateBarQuote, flightCount, nonstopOnly: false, airline: 'All airlines' };
  console.log(JSON.stringify(observation));
  await testInfo.attach('route-fare-observation', { body: JSON.stringify(observation, null, 2), contentType: 'application/json' });
  await page.screenshot({ path: testInfo.outputPath('route-results.png'), fullPage: true });

  if (flightCount === 0) {
    await visible(flights.getByText('No flights found', { exact: true }));
    await visible(button(flights, 'Modify search'));
    expect({ calendarQuote, dateBarQuote }, 'No unfiltered Chengdu-Shenzhen flights on 2026-07-22: neither calendar should advertise an available fare')
      .toEqual({ calendarQuote: null, dateBarQuote: null });
  } else {
    // Also accepts a fix that supplies actual matching inventory instead of suppressing quotes.
    await expect(flights.getByText('No flights found', { exact: true })).not.toBeVisible();
  }
});
