import { expect, still, test } from './page';

test('a 3-sphere gives way to a 2-sphere', async ({ page }) => {
  await page.goto('/#/conifold?runs=off');
  await still(page);
  const status = page.locator('output');
  const pinch = page.getByRole('slider', { name: 'Pinch' });
  for (const [value, text] of [
    ['-0.5', 'A 3-sphere in the middle'],
    ['0', 'a sharp point'],
    ['0.5', 'A 2-sphere in the middle'],
  ]) {
    await pinch.fill(value);
    await expect(status).toContainText(text);
  }
  await still(page);
});
