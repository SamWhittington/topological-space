import { expect, picture, setting, still, test } from './page';

test('fits a phone, and a finger turns the sky', async ({ page }) => {
  await page.goto('/#/universe?space=poincare&at=0.03,0.05,0.1,0.1,0.8,0');
  await still(page);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(wide).toBeLessThanOrEqual(0);
  for (const part of [
    page.getByRole('heading'),
    page.getByRole('slider'),
    page.getByLabel('Settings'),
  ])
    await expect(part).toBeInViewport();
  const before = await setting(page, 'at');
  await page.getByRole('application').tap({ position: { x: 180, y: 220 } });
  await page.mouse.move(180, 220);
  await page.mouse.down();
  await page.mouse.move(240, 260, { steps: 3 });
  await page.mouse.up();
  await expect.poll(() => setting(page, 'at')).not.toBe(before);
  await picture(page);
});
