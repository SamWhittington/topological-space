import { expect, still, test } from './page';

test('the Chern number changes only where the gap closes', async ({ page }) => {
  await page.goto('/#/insulator?runs=off');
  await still(page);
  const says = (text: string) => expect(page.locator('output')).toContainText(text);
  const tune = page.getByRole('slider', { name: 'Tune the crystal' });
  await says('Chern number 1');
  for (const [m, text] of [
    ['1.9', 'Chern number 1'],
    ['2', 'The gap is closed'],
    ['2.5', 'Chern number 0'],
    ['0', 'The gap is closed'],
    ['-1', 'Chern number −1'],
  ]) {
    await tune.fill(m);
    await says(text);
  }
});
