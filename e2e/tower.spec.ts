import { expect, still, test } from './page';

test('the matrix decides the geometry of the tower', async ({ page }) => {
  await page.goto('/#/tower');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('Sol · a + d = 3');
  const press = (name: string) => page.getByRole('button', { name }).click();
  await press('Take row 2 from row 1');
  await expect(status).toContainText('Nil · a + d = 2');
  await press('Take row 1 from row 2');
  await expect(status).toContainText('Flat space · a + d = 2');
  await still(page);
  // Where the torus would become too thin to be seen, it goes no further.
  const add = page.getByRole('button', { name: 'Add row 2 to row 1' });
  for (let i = 0; i < 3; i++) await add.click();
  await expect(add).toBeDisabled();
  // In the tower the keys move you.
  await page.getByRole('application').focus();
  await page.keyboard.press('KeyW');
  await still(page);
});
