import { expect, still, test } from './page';

test('three rods stretch a thread by a factor, two do not', async ({ page }) => {
  await page.goto('/#/stirring?runs=off&time=0');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('0 exchanges');
  const stir = page.getByRole('slider', { name: 'Stir' });
  await stir.fill('16');
  await expect(status).toContainText(/16 exchanges.*\d\d,\d{3} times as long/);
  await page.getByText('The left two alone').click();
  await stir.fill('16');
  await expect(status).toContainText(/16 exchanges.*a thread is \d\d(\.\d)? times as long/);
});
