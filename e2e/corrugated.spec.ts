import { expect, still, test } from './page';

test('every set of waves brings the square nearer to its true lengths', async ({ page }) => {
  await page.goto('/#/corrugated?runs=off&steps=0');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('off by 75%');
  const waves = page.getByRole('slider', { name: 'Lay on the waves' });
  await waves.fill('2');
  await expect(status).toContainText('Waves over waves');
  await expect(status).toContainText('off by 36%');
  await waves.fill('3');
  await expect(status).toContainText('off by 7%');
  // From near by the finest waves are drawn.
  await page.mouse.move(640, 300);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -400);
  await still(page);
});
