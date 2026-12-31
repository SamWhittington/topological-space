import { expect, still, test } from './page';

test('the exotic sphere is built in three steps', async ({ page }) => {
  await page.goto('/#/exotic?runs=off');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('corner 2 of the outer copy, and corner 1 of the outer copy');
  const doors = page.getByRole('slider', { name: 'Go through the doors' });
  await doors.fill('8');
  await expect(status).toContainText('three steps');
  await doors.fill('14');
  await expect(status).toContainText('four steps');
  await page.getByText('3. Turn a torus').click();
  await page.getByRole('slider', { name: 'Put the torus back turned' }).fill('0.5');
  await expect(status).toContainText('no thread closes');
  await page.getByText('1. Take four curves out').click();
  await still(page);
  await page.getByText('What is true here').click();
  await expect(page.getByText('As of 31 December 2026')).toBeVisible();
});
