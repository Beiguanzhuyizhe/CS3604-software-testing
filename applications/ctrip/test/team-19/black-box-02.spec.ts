// requirements: REQ-9.2, REQ-9.3
// Destination identity oracle: a Chongqing link must not present Beijing as its destination.
import { test, expect } from '@playwright/test';
import { button, region, visible, openHome, installClock, openAirport } from '../baseline/helpers';

test.beforeEach(async ({ page }) => { await installClock(page); });

test('Team 19: Chongqing directory link must not open Beijing Capital Airport', async ({ page }, testInfo) => {
  await openHome(page);
  await openAirport(page);
  const domestic = region(page, 'Domestic airports');
  await button(domestic, 'C').click();
  const chongqing = domestic.getByRole('link', { name: 'Chongqing', exact: true });
  await visible(chongqing);
  await testInfo.attach('Chongqing directory entry', {
    body: await page.screenshot({ fullPage: true }), contentType: 'image/png',
  });
  const clickedHref = await chongqing.getAttribute('href');
  await chongqing.click();

  // Wait for navigation so assertions cannot pass against the original directory.
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).not.toHaveText('Airport guide');
  await visible(title);
  const observation = { clickedLink: 'Chongqing', clickedHref, finalHash: new URL(page.url()).hash, heading: await title.innerText() };
  console.log(JSON.stringify(observation));
  await testInfo.attach('airport-destination-observation', { body: JSON.stringify(observation, null, 2), contentType: 'application/json' });
  await page.screenshot({ path: testInfo.outputPath('airport-destination.png'), fullPage: true });
  // No invented Chongqing airport name, phone, runway count or URL spelling.
  expect(await title.innerText(), 'Clicking Chongqing must not identify the destination as Beijing Capital Airport')
    .not.toBe('Beijing Capital Airport');
  const overview = region(page, 'Airport overview');
  if (await overview.count()) {
    await expect(overview, 'Chongqing must not expose Beijing Capital Airport as its airport overview')
      .not.toContainText('Beijing Capital Airport');
  }
});
