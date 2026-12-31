import { expect, still, test } from './page';

test('bending passes through the surfaces with names', async ({ page }) => {
  await page.goto('/#/minimal?runs=off&turn=0');
  await still(page);
  const bend = page.getByRole('slider', { name: 'Bend' });
  const says = (text: string) => expect(page.locator('output')).toContainText(text);
  await says('Catenoid');
  await bend.fill('0.5');
  await says('Between');
  await bend.fill('1.5708');
  await says('Helicoid');
  await page.getByText('Schwarz’s surfaces').click();
  await says('Schwarz’s P');
  // Near the gyroid it goes to it.
  await bend.fill('0.9');
  await says('The gyroid');
  await says('52.0°');
});
