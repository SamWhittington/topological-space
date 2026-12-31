import { expect, still, test } from './page';

test('the drum has its tones, and a click strikes it', async ({ page }) => {
  await page.goto('/#/drum?runs=off');
  await still(page);
  const status = page.locator('output');
  await expect(status).toContainText('the lowest 3.8');
  await page.getByRole('slider', { name: 'One tone alone' }).fill('4');
  await expect(status).toContainText('Tone 4');
  await expect(status).toContainText('eigenvalue 5.3');
  await page.getByText('Drawn out farther').click();
  await expect(status).toContainText('the lowest 1.1');
  await page.mouse.click(860, 380);
  await expect(page).toHaveURL(/at=\d+/);
  await page.getByRole('button', { name: 'Strike again' }).click();
});
