import { difference, expect, picture, setting, test } from './page';

test('the sparks fly on, and the ball can be turned', async ({ page }) => {
  await page.goto('/#/mirror?runs=off&time=0.5');
  const early = await picture(page);
  await page.getByRole('slider', { name: 'Time' }).fill('1.5');
  await expect.poll(async () => Number(await setting(page, 'time'))).toBeCloseTo(1.5, 1);
  const late = await picture(page);
  expect(await difference(page, early, late)).toBeGreaterThan(0.05);
  await page.mouse.move(420, 200);
  await page.mouse.down();
  await page.mouse.move(425, 200);
  // Held still for so long that the picture comes to rest.
  await page.waitForTimeout(600);
  await page.mouse.move(560, 240, { steps: 5 });
  await page.mouse.up();
  // Just after the drag the old picture may still be there.
  await expect.poll(async () => difference(page, late, await picture(page))).toBeGreaterThan(0.1);
  await page.getByRole('checkbox', { name: 'Let time run' }).check();
  await expect
    .poll(async () => Number(await page.getByRole('slider', { name: 'Time' }).inputValue()))
    .not.toBeCloseTo(1.5, 1);
});
