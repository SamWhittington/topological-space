import { expect, still, test } from './page';

test('the exotic sphere is built in three steps', async ({ page }) => {
  await page.goto('/#/exotic?runs=off');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('point 2 of the outer copy, and point 1 of the outer copy');
  const doors = page.getByRole('slider', { name: 'Go through the doors' });
  await doors.fill('8');
  await expect(status).toContainText('three steps');
  await doors.fill('14');
  await expect(status).toContainText('four steps');
  await page.getByText('3. Put a torus back').click();
  await page.getByRole('slider', { name: 'Put the torus back differently' }).fill('0.5');
  await expect(status).toContainText('no thread closes');
  await page.getByText('1. Take four curves out').click();
  await still(page);
  await page.getByText('Mathematics', { exact: true }).click();
  await expect(page.getByText('As of 1 January 2027')).toBeVisible();
});
