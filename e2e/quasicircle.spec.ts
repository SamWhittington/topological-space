import { expect, still, test } from './page';

test('the dial leads from a round circle to the gasket', async ({ page }) => {
  await page.goto('/#/quasicircle?runs=off&bend=0');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('A round circle');
  const bend = page.getByRole('slider', { name: 'Bend the circle' });
  await bend.fill('0.5');
  await expect(status).toContainText('A quasicircle');
  await bend.fill('1');
  await expect(status).toContainText('The gasket of Apollonius');
  await page.getByText('Hang the sheet').click();
  await still(page);
});
