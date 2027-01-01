import { expect, still, test } from './page';

test('the loops add up to nearly a half, however the torus is twisted', async ({ page }) => {
  await page.goto('/#/loops?runs=off');
  await still(page);
  const status = page.locator('output').filter({ hasText: 'add up to' });
  const twist = page.getByRole('slider', { name: 'Twist the torus' });
  for (const value of ['0', '0.3', '-0.5']) {
    await twist.fill(value);
    await expect(status).toContainText(/0\.(499\d|5000); all would give ½/);
  }
  await page.getByRole('slider', { name: 'Show one loop alone' }).fill('3');
  await expect(page.getByText(/times one way( backwards)?, \d+ times the other/)).toBeVisible();
  await still(page);
});
