import { expect, still, test } from './page';

test('a thin neck is cut and a wide one is not', async ({ page }) => {
  await page.goto('/#/flow?runs=off&time=0.95');
  await still(page);
  const status = page.locator('output').filter({ hasText: 'piece' });
  await expect(status).toContainText('In 2 pieces');
  await page.getByRole('slider', { name: 'Width of the necks' }).fill('0.44');
  await page.getByRole('slider', { name: 'Time' }).fill('0.95');
  await expect(status).toContainText('In one piece');
  await expect(status).toContainText('no cut yet');
  await page.getByRole('slider', { name: 'Balls in a row' }).fill('3');
  await page.getByRole('slider', { name: 'Width of the necks' }).fill('0.16');
  await page.getByRole('slider', { name: 'Time' }).fill('0.9');
  await expect(status).toContainText('2 cuts');
});
