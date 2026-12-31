import { expect, still, test } from './page';

test('time runs slower towards the horizon', async ({ page }) => {
  await page.goto('/#/blackhole');
  await still(page);
  const hover = page.getByRole('slider', { name: 'Hover nearer to the horizon' });
  await hover.fill('0.3');
  await expect(page.locator('output')).toContainText('1.0 pass');
  await hover.fill('2.6');
  await expect(page.locator('output')).toContainText(/2\d\.\d pass/);
  await still(page);
  await page.getByRole('application').focus();
  await page.keyboard.press('KeyW');
  await still(page);
});
