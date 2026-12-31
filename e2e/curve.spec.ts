import { difference, expect, picture, setting, test } from './page';

test('the sphere-filling curve looks as it did, and folds more finely the farther you look', async ({
  page,
}) => {
  await page.goto('/#/curve?sight=4');
  const near = await picture(page);
  expect(near).toMatchSnapshot('curve.png', { threshold: 0.2, maxDiffPixelRatio: 0.02 });
  await page.getByRole('slider', { name: 'How far you look' }).fill('7');
  await expect.poll(async () => Number(await setting(page, 'sight'))).toBeCloseTo(7, 1);
  expect(await difference(page, near, await picture(page))).toBeGreaterThan(0.3);
});
