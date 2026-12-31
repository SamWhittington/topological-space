import { expect, still, test } from './page';

test('the film snaps when the regions are drawn apart', async ({ page }) => {
  await page.goto('/#/entanglement?runs=off');
  await still(page);
  const status = page
    .locator('output')
    .filter({ hasText: /area|tube/ })
    .last();
  const distance = page.getByRole('slider', { name: 'Distance between the regions' });
  for (const [value, one, other] of [
    ['0.6', 'Joined', 'saves an area of 3.9'],
    ['0.95', 'Apart', 'a tube would cost 0.5'],
    ['1.3', 'Apart', 'no tube can join them'],
  ]) {
    await distance.fill(value);
    await expect(status).toContainText(one);
    await expect(status).toContainText(other);
  }
  await still(page);
});
