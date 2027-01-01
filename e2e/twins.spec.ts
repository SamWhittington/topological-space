import { expect, still, test } from './page';

test('the twins are one at first, and then differ in straight distances', async ({ page }) => {
  await page.goto('/#/twins?runs=off&part=0');
  await still(page);
  const apart = async () => {
    const text = await page.locator('output').innerText();
    return [...text.matchAll(/\d+\.\d+/g)].map(Number);
  };
  const [a, b] = await apart();
  expect(a).toBe(b);
  await page.getByRole('slider', { name: 'Part the twins' }).fill('1');
  await expect
    .poll(async () => Math.abs((await apart())[0] - (await apart())[1]))
    .toBeGreaterThan(0.2);
  await still(page);
});
