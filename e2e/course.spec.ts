import type { Page } from '@playwright/test';
import { expect, setting, still, test } from './page';

const next = (page: Page) => page.getByRole('button', { name: 'Next' }).click();
const done = (page: Page) => expect(page.getByText('Done.')).toBeVisible();

test('chapter 1: the puzzle can be solved by hand, on the wall and with the keys', async ({
  page,
}) => {
  await page.goto('/#/stencils');
  await still(page);
  await next(page);
  await expect(page.getByText('Try it.')).toBeVisible();
  // A tile of Carol's wall in the picture.
  const shut = page.locator('button[aria-pressed=false]');
  await expect(shut).toHaveCount(0);
  await page.mouse.click(235, 270);
  await expect(shut).toHaveCount(1);
  await expect(shut).toHaveAccessibleName(/Carol, j 0/);
  await done(page);
  await next(page);
  // Two lamps: i = j and k = 0.
  for (const name of ['Bob, i 0, j 1', 'Bob, i 1, j 0', 'Alice, k 1, i 0', 'Alice, k 1, i 1']) {
    await page.getByRole('button', { name }).focus();
    await page.keyboard.press('Enter');
  }
  await done(page);
  await expect(page.locator('output')).toContainText('2.00');
  await next(page);
  await next(page);
  await page.getByRole('button', { name: 'Most words we know' }).click();
  await expect(page.locator('output')).toContainText('1.84');
  await done(page);
  await still(page);
});

test('chapter 2: people can be dragged, and the price follows', async ({ page }) => {
  await page.goto('/#/price?step=3&runs=off&turn=0.2');
  await still(page);
  const output = page.locator('output');
  await expect(output).toContainText('1.500');
  const at = async (name: string) => {
    const box = (await page.locator('[class*=labels] span', { hasText: name }).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  const [[ax, ay], [bx, by], [cx, cy]] = await Promise.all(['Alice', 'Bob', 'Carol'].map(at));
  // The bead lies a little below its name. Carol goes between the others.
  await page.mouse.move(cx, cy + 15);
  await page.mouse.down();
  await page.mouse.move((ax + bx) / 2, (ay + by) / 2 + 15, { steps: 6 });
  await page.mouse.up();
  await done(page);
  await expect(output).toContainText('1.00');
  await still(page);
  // Beside the people the same movement turns the picture, and leaves them where they are.
  await expect.poll(() => setting(page, 'sites')).not.toBe(null);
  const sites = await setting(page, 'sites');
  await page.mouse.move(120, 330);
  await page.mouse.down();
  await page.mouse.move(200, 330, { steps: 4 });
  await page.mouse.up();
  await still(page);
  expect(await setting(page, 'sites')).toBe(sites);
});

test('chapter 2: the arrow keys move people too, and the last step rests for who wants no movement', async ({
  page,
}) => {
  await page.goto('/#/price?step=3&runs=off&turn=0.2');
  await still(page);
  // Carol stands at the upper right, and goes down to the line between the others.
  const carol = page.getByRole('button', { name: /^Carol, at 0\.50, 0\.29/ });
  await carol.focus();
  for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowDown');
  for (let i = 0; i < 15; i++) await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: /^Carol, at -0\.25, -0\.16/ })).toBeFocused();
  await done(page);
  await next(page);
  await next(page);
  await expect(page.getByRole('checkbox', { name: 'Let it turn' })).not.toBeChecked();
  await still(page);
});

test('chapter 3: both tables unfold, with one rank and two prices', async ({ page }) => {
  await page.goto('/#/tables?step=1');
  await still(page);
  await page.getByRole('slider', { name: 'Unfold' }).fill('1');
  await done(page);
  await expect(page.locator('output').first()).toContainText('ranks 8 and 8');
  await next(page);
  await page.getByText('Carol', { exact: true }).click();
  await done(page);
  await next(page);
  await page.getByRole('slider', { name: 'Number of values' }).fill('25');
  await done(page);
  await still(page);
});

test('chapter 4: two losses together bring back the identity', async ({ page }) => {
  await page.goto('/#/small?step=1');
  await still(page);
  await page.getByRole('slider', { name: 'Whole turns' }).fill('2');
  await page.getByRole('slider', { name: 'A little push' }).fill('0.3');
  await done(page);
  await next(page);
  await next(page);
  const output = page.locator('output').last();
  await page.getByRole('checkbox', { name: 'Lose whole turns' }).check();
  await expect(output).toContainText('the reader sees 4');
  await page.getByRole('checkbox', { name: 'Round' }).check();
  await done(page);
  await expect(output).toContainText('the reader sees 4');
  await still(page);
});

test('chapter 5: the staircase comes back to the floor for one number, and not for two', async ({
  page,
}) => {
  await page.goto('/#/places?step=1');
  await still(page);
  const output = page.locator('output').last();
  await expect(output).toContainText('left over 0');
  await page.getByLabel('First number').fill('50');
  await done(page);
  await next(page);
  await page.getByLabel('Second number').fill('512');
  await done(page);
  await next(page);
  await page.getByLabel('First number').fill('90');
  await done(page);
  await expect(output).toContainText('left over 0.347');
  await still(page);
});

test('chapter 6: the keys find a golden point as well, and no address breaks the sum', async ({
  page,
}) => {
  await page.goto('/#/abc?step=1');
  await still(page);
  const points = page.getByRole('slider', { name: 'Go through the points' });
  await points.focus();
  await page.keyboard.press('End');
  await done(page);
  await page.keyboard.press('Home');
  await expect(page.getByText('and c is 9.')).toBeVisible();
  await page.goto('/#/abc?a=2&c=4');
  await page.reload();
  await expect(page.getByText('Each prime once: 6, and c is 4.')).toBeVisible();
  await still(page);
});

test('chapter 6: tilting the glass leaves few sums above it, and the last step leads back', async ({
  page,
}) => {
  await page.goto('/#/abc?step=2');
  await still(page);
  const output = page.locator('output').last();
  await expect(output).toContainText('418 points');
  await page.getByRole('slider', { name: 'Tilt the glass' }).fill('0.3');
  await expect(output).toContainText('13 points');
  await done(page);
  for (let i = 0; i < 3; i++) await next(page);
  await still(page);
  await page.getByRole('link', { name: 'Back to chapter 1' }).click();
  await expect(page.getByRole('heading', { name: 'Three stencils' })).toBeVisible();
  await still(page);
});
