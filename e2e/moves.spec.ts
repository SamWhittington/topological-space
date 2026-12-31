import { expect, still, test } from './page';

test('five changes free the rope', async ({ page }) => {
  await page.goto('/#/moves?runs=off');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('0 of 5');
  const pass = page.getByRole('slider', { name: 'Let the rope pass through itself' });
  await pass.fill('4');
  await expect(status).toContainText('12n412');
  await pass.fill('5');
  await expect(status).toContainText('no knot is left');
  await still(page);
});
