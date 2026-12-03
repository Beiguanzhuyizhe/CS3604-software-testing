// requirements: REQ-3.8, REQ-3.9, REQ-8.3
import { test, expect } from '@playwright/test';
import { openHome, installClock, loginOwner, openBooking, submitBooking,
  radio, button, action, region, tab } from '../baseline/helpers';

test('Team 19: newly paid booking appears in pending vouchers', async ({ page }, testInfo) => {
  await installClock(page);
  await openHome(page);
  await loginOwner(page, 'user');
  await openBooking(page);
  await submitBooking(page);
  await radio(page, 'Alipay').check();
  const paymentResponse = page.waitForResponse(response =>
    response.url().endsWith('/api') &&
    response.request().postDataJSON()?.action === 'orders.pay');
  await button(page, 'Pay now').click();
  const payment = await (await paymentResponse).json();
  await expect(page.getByRole('status').filter({ hasText: 'Payment successful' })).toBeVisible();
  expect(payment.order.payment_status).toBe('Paid');
  expect(payment.order.payment_date).toBe('2026-07-19');
  const number = payment.order.number;
  await testInfo.attach('paid-order', {
    body: JSON.stringify({ number, payment_status: payment.order.payment_status,
      payment_date: payment.order.payment_date, voucher_status: payment.order.voucher_status }, null, 2),
    contentType: 'application/json',
  });
  await page.screenshot({ path: testInfo.outputPath('payment-success.png'), fullPage: true });
  await action(page, 'More services').click();
  await action(page, 'Reimbursement vouchers').click();
  await tab(page, 'Pending').click();
  // Reload to exclude a stale client-side list; the paid order must persist.
  await page.reload();
  await expect(region(page, 'Pending vouchers')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('pending-vouchers.png'), fullPage: true });
  await expect(region(page, 'Pending vouchers').getByText(number, { exact: true })).toBeVisible();
});
