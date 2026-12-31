import { expect, still, test } from './page';

test('the degree sets the equation and its handles', async ({ page }) => {
  await page.goto('/#/quintic?runs=off');
  await still(page);
  await expect(page.getByText('6 handles')).toBeVisible();
  await page.getByRole('slider', { name: 'Degree' }).fill('3');
  await expect(page.getByText('1 handle', { exact: true })).toBeVisible();
  await page.getByRole('slider', { name: 'Turn the fourth dimension' }).fill('1.5708');
  await expect(page.getByText('90°')).toBeVisible();
});
