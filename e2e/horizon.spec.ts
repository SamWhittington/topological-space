import type { Page } from '@playwright/test';
import { difference, expect, picture, setting, still, test } from './page';

const open = async (page: Page, query: string) => {
  await page.goto(`/#/horizon?runs=off${query}`);
  await still(page);
};

for (const [name, query] of [
  ['horizon', ''],
  ['horizon-late', '&time=1.8&marks=on'],
])
  test(`the sky ${name} looks as it did`, async ({ page }) => {
    await open(page, query);
    expect(await picture(page)).toMatchSnapshot(`${name}.png`, {
      threshold: 0.2,
      maxDiffPixelRatio: 0.03,
    });
  });

test('time empties the sky, and speed draws it together', async ({ page }) => {
  await open(page, '');
  const early = await picture(page);
  await page.getByRole('slider', { name: 'Time' }).fill('3');
  await expect(page.getByText('0.2 can still be reached')).toBeVisible();
  expect(await difference(page, early, await picture(page))).toBeGreaterThan(0.02);
  await page.getByRole('slider', { name: 'Time' }).fill('0');
  await page.getByRole('slider', { name: 'Your own speed, ahead' }).fill('0.9');
  await expect.poll(async () => Number(await setting(page, 'speed'))).toBeCloseTo(0.9, 1);
  expect(await difference(page, early, await picture(page))).toBeGreaterThan(0.05);
});

test('time runs when it is let, and stops when it is set', async ({ page }) => {
  await open(page, '&time=1');
  await page.getByRole('checkbox', { name: 'Let time run' }).check();
  const now = async () => Number(await page.getByRole('slider', { name: 'Time' }).inputValue());
  await expect.poll(now).toBeGreaterThan(1.1);
  await page.getByRole('slider', { name: 'Time' }).fill('2');
  await expect(page.getByRole('checkbox', { name: 'Let time run' })).not.toBeChecked();
  await still(page);
  expect(await now()).toBeCloseTo(2, 1);
});
