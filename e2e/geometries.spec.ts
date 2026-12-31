import { expect, still, test } from './page';

test('the map leads from geometry to geometry', async ({ page }) => {
  await page.goto('/#/geometries');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('Nil');
  const map = page.getByRole('slider', { name: 'Map of geometries' });
  await map.press('ArrowRight');
  await expect(status).toContainText('S³, squashed');
  await map.press('ArrowLeft');
  await map.press('ArrowLeft');
  await expect(status).toContainText('Cover of SL₂(R)');
  for (let i = 0; i < 9; i++) await map.press('ArrowDown');
  await expect(status).toContainText('H² × R');
  await still(page);
  // In the hall the keys move you.
  await page.getByRole('application').focus();
  await page.keyboard.press('KeyW');
  await still(page);
});
