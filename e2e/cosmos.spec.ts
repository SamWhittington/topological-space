import { expect, still, test } from './page';

test('the dial cuts new facets, and a click tells what a facet is', async ({ page }) => {
  await page.goto('/#/cosmos?runs=off&cut=0');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('The associahedron: 9 facets, 14 corners');
  await page.getByRole('slider', { name: 'Cut' }).fill('0.5');
  await expect(status).toContainText('The cosmohedron: 44 facets, 72 corners');
  await expect(page.getByText('Click a facet')).toBeVisible();
  await page.mouse.click(660, 300);
  await expect(page.getByText('This facet cuts the hexagon into')).toBeVisible();
});
