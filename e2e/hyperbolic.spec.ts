import { expect, still, test } from './page';

test('the devices have their sites, and a click strikes one', async ({ page }) => {
  await page.goto('/#/hyperbolic?runs=off');
  await still(page);
  await expect(page.getByText('848 sites, 1024 links')).toBeVisible();
  await page.getByText('Only the part that was built').click();
  await expect(page.getByText('48 sites, 56 links')).toBeVisible();
  await page.getByText('Dodecagons').click();
  await expect(page.getByText('56 sites, 60 links')).toBeVisible();
  await expect(page).not.toHaveURL(/at=/);
  await page.mouse.click(860, 380);
  await expect(page).toHaveURL(/at=\d+/);
});
