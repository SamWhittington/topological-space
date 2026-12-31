import { difference, expect, picture, setting, test } from './page';

test('the fibres follow what is chosen', async ({ page }) => {
  await page.goto('/#/hopf?runs=off');
  const circles = await picture(page);
  await page.getByText('Trefoils', { exact: true }).click();
  await expect.poll(() => setting(page, 'knot')).toBe('2-3');
  const knots = await picture(page);
  expect(await difference(page, circles, knots)).toBeGreaterThan(0.1);
  await page.getByText('A flower').click();
  await expect.poll(() => setting(page, 'family')).toBe('flower');
  await page.getByRole('slider', { name: 'Turn the 3-sphere' }).fill('1.5');
  await expect(page.getByRole('status')).toContainText(/8[56]°/);
  expect(await difference(page, knots, await picture(page))).toBeGreaterThan(0.1);
  await page.getByRole('checkbox', { name: /Show the magnet/ }).check();
  await expect(page.getByText('Trefoils', { exact: true })).toBeHidden();
});
