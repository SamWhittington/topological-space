import type { Page } from '@playwright/test';
import { difference, expect, picture, setting, still, test } from './page';

const open = async (page: Page, query = '') => {
  await page.goto(`/#/surgery${query}`);
  await still(page);
};
const says = (page: Page, text: string) => expect(page.getByRole('status')).toContainText(text);

for (const [name, query, text] of [
  ['knot', '', 'The knot, not filled · volume 2.0299'],
  ['surgery-5', '?p=5&q=1', 'Slope 5: a closed space · volume 0.9814'],
  ['surgery-5-2', '?p=5&q=2', 'Slope 5/2: a closed space · volume 1.5295'],
])
  test(`the filling ${query} looks as it did`, async ({ page }) => {
    await open(page, query);
    await says(page, text);
    expect(await picture(page)).toMatchSnapshot(`${name}.png`, {
      threshold: 0.2,
      maxDiffPixelRatio: 0.02,
    });
  });

test('a slope is chosen in the plane, and near a whole one it is that', async ({ page }) => {
  await open(page);
  const before = await picture(page);
  const pad = page.getByRole('slider', { name: 'Slope of the surgery' });
  const { x, y, width, height } = (await pad.boundingBox())!;
  // The plane runs from -9.5 to 9.5 and from 0 to 4.6: this is just beside 7/3.
  await page.mouse.click(x + ((7.06 + 9.5) / 19) * width, y + ((4.6 - 3.04) / 4.6) * height);
  await says(page, 'Slope 7/3: a closed space · volume 1.8058');
  await expect.poll(() => setting(page, 'p')).toBe('7');
  expect(await difference(page, before, await picture(page))).toBeGreaterThan(0.1);
  await page.getByRole('button', { name: 'Take the filling out' }).click();
  await says(page, 'The knot, not filled');
  await expect.poll(() => setting(page, 'p')).toBe(null);
});

test('no slope is taken where there is no hyperbolic space', async ({ page }) => {
  await open(page, '?p=5&q=1');
  const pad = page.getByRole('slider', { name: 'Slope of the surgery' });
  const { x, y, width, height } = (await pad.boundingBox())!;
  await page.mouse.click(x + ((2 + 9.5) / 19) * width, y + ((4.6 - 0.5) / 4.6) * height);
  await says(page, 'Slope 5: a closed space');
  // Nor from an address.
  await page.goto('about:blank');
  await open(page, '?p=3&q=1');
  await says(page, 'The knot, not filled');
});

test('the arrow keys move the slope', async ({ page }) => {
  await open(page, '?p=6&q=2.5');
  await page.getByRole('slider', { name: 'Slope of the surgery' }).focus();
  await page.keyboard.press('ArrowUp');
  await says(page, 'Between slopes: 6, 2.75');
});

test('the menu leads from exhibit to exhibit, and back', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'All exhibits' }).click();
  await page.getByRole('link', { name: 'A closed universe' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'A closed universe' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'A closed universe' })).toBeHidden();
  await page.goBack();
  await expect(
    page.getByRole('heading', { level: 1, name: 'The Dehn surgery dial' }),
  ).toBeVisible();
});
