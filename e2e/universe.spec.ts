import type { Page } from '@playwright/test';
import { difference, expect, picture, setting, still, test } from './page';

const SPACES = {
  torus: '3-torus',
  quarter: 'Quarter-turn space',
  wendt: 'Hantzsche–Wendt space',
  quaternion: 'Quaternion space',
  octahedral: 'Octahedral space',
  poincare: 'Poincaré dodecahedral space',
  seifert: 'Seifert–Weber space',
  weeks: 'Weeks manifold',
  meyerhoff: 'Meyerhoff manifold',
};
const PLACE = 'at=0.12,0.05,0.1,0.1,0.8,0';

const sky = (page: Page) => page.getByRole('application');
const open = async (page: Page, query = `space=seifert&${PLACE}`) => {
  await page.goto(`/#/universe?${query}`);
  await still(page);
};

for (const [id, name] of Object.entries(SPACES))
  test(`${name} looks as it did`, async ({ page }) => {
    await open(page, `space=${id}&${PLACE}`);
    await expect(page.getByRole('radio', { name })).toBeChecked();
    // One set of pictures for all browsers: they agree but for the rims of things.
    expect(await picture(page)).toMatchSnapshot(`${id}.png`, {
      threshold: 0.2,
      maxDiffPixelRatio: 0.02,
    });
  });

test('opens by itself, and moves on to another space', async ({ page }) => {
  await page.goto('/');
  const first = await picture(page);
  await expect(page.getByRole('heading', { name: 'A closed universe' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Weeks manifold' })).toBeChecked();
  await page.getByText('Seifert–Weber space').click();
  await expect.poll(() => setting(page, 'space')).toBe('seifert');
  expect(await difference(page, first, await picture(page))).toBeGreaterThan(0.2);
});

test('the dial decides how far you see', async ({ page }) => {
  await open(page);
  const far = await picture(page);
  const dial = page.getByRole('slider', { name: 'How far you can see' });
  await dial.fill('1.5');
  await expect.poll(async () => Number(await setting(page, 'sight'))).toBeCloseTo(1.5, 1);
  await expect(page.getByRole('status')).toContainText('1.5 radii of curvature');
  expect(await difference(page, far, await picture(page))).toBeGreaterThan(0.02);
  await dial.fill('0');
  await expect(page.getByRole('status')).toContainText('On average 0.0 images');
});

test('the walls can be shown', async ({ page }) => {
  await open(page);
  const without = await picture(page);
  await page.getByRole('checkbox', { name: /Show the walls/ }).check();
  await expect.poll(() => setting(page, 'walls')).toBe('on');
  expect(await difference(page, without, await picture(page))).toBeGreaterThan(0.3);
});

test('dragging turns and the wheel flies', async ({ page }) => {
  await open(page);
  const before = await setting(page, 'at');
  await page.mouse.move(300, 250);
  await page.mouse.down();
  await page.mouse.move(420, 280, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => setting(page, 'at')).not.toBe(before);
  await still(page);
  const [turned, was] = [await setting(page, 'at'), before].map((at) => at!.split(',').map(Number));
  // Turning leaves the place, up to what keeps the craft clear of things.
  expect(Math.hypot(...turned.slice(0, 3).map((x, i) => x - was[i]))).toBeLessThan(0.02);
  await page.mouse.wheel(0, -200);
  await expect
    .poll(async () => {
      const at = (await setting(page, 'at'))!.split(',').map(Number);
      return Math.hypot(...at.slice(0, 3).map((x, i) => x - turned[i]));
    })
    .toBeGreaterThan(0.05);
});

test('the keys fly the craft through a wall and back into the cell', async ({ page }) => {
  // So near to the wall that a single tap leads through it, as a slow machine may see no more of the key.
  await open(page, `space=torus&at=0,0.5,0.97,0,3.1416,0`);
  await sky(page).focus();
  await expect
    .poll(async () => {
      await page.keyboard.down('KeyW');
      await page.waitForTimeout(600);
      await page.keyboard.up('KeyW');
      await still(page);
      return Number((await setting(page, 'at'))!.split(',')[2]);
    })
    .toBeLessThan(0);
});

test('an address brings the same picture back', async ({ page }) => {
  await open(page, `space=octahedral&walls=on&sight=2.00&${PLACE}`);
  const before = await picture(page);
  await page.goto('about:blank');
  await open(page, `space=octahedral&walls=on&sight=2.00&${PLACE}`);
  // A slow machine may take fewer samples of the one than of the other, which shows on 0.2% of the pixels.
  expect(await difference(page, before, await picture(page))).toBeLessThan(0.005);
});

test('a new address is followed at once', async ({ page }) => {
  await open(page);
  await page.evaluate(() => (location.hash = '#/universe?space=torus'));
  await expect(page.getByRole('radio', { name: '3-torus' })).toBeChecked();
});

test('nonsense in an address does no harm', async ({ page }) => {
  await open(page, 'space=nowhere&sight=-4&at=1,2,x&walls=perhaps');
  await expect(page.getByRole('radio', { name: 'Weeks manifold' })).toBeChecked();
});

test('the keyboard alone is enough', async ({ page, browserName }) => {
  await open(page);
  await page.getByRole('radio', { name: 'Seifert–Weber space' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Weeks manifold' })).toBeChecked();
  await page.getByText('Mathematics', { exact: true }).focus();
  await page.keyboard.press(browserName === 'webkit' ? 'Space' : 'Enter');
  await expect(page.getByText('The smallest of all closed hyperbolic')).toBeVisible();
  await expect(page.getByRole('link', { name: /Milley/ })).toHaveAttribute('href', /^https:/);
});

test('it moves by itself where motion is welcome, until it is touched', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/universe?space=torus');
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('canvas[data-still]')).toHaveCount(0);
  await sky(page).click();
  await still(page);
});

test('without any graphics it says so', async ({ browser }) => {
  // Not the page that forgives nothing: here errors are expected.
  const page = await browser.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'gpu', { value: undefined });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('could not be drawn');
  await page.close();
});
