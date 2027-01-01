/** What the browser tests share: a page that forgives no error, and pictures at rest. */
import { test as base, expect, type Page } from '@playwright/test';

/** Any error or warning of the page fails the test, also a drawing call that the browser refuses. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, run) => {
    const complaints: string[] = [];
    page.on('pageerror', (error) => complaints.push(error.message));
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) complaints.push(message.text());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await run(page);
    expect(complaints.filter((text) => !HARMLESS.test(text))).toEqual([]);
  },
});
export { expect };

/** Notices that a browser falls back to WebGL 2 or that we closed a canvas, and what some say of their own speed. */
const HARMLESS =
  /WebGPU is (not available|disabled)|No available adapters|powerPreference|without vertex attrib 0|context was lost|lazy initialization|After reporting 32|due to ReadPixels/;

export const still = (page: Page) => expect(page.locator('canvas[data-still]')).toBeVisible();

/** The picture at rest, without the panels over it. */
export async function picture(page: Page): Promise<Buffer> {
  await still(page);
  return page.screenshot({
    style: 'section, header, [class*=dial], [class*=labels] { visibility: hidden }',
  });
}

/** The share of the pixels in which two pictures differ to the eye. */
export const difference = (page: Page, a: Buffer, b: Buffer): Promise<number> =>
  page.evaluate(
    async (pngs) => {
      const [p, q] = await Promise.all(
        pngs.map(async (png) => {
          const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let n = 0;
      for (let i = 0; i < p.length; i += 4)
        if ([0, 1, 2].some((c) => Math.abs(p[i + c] - q[i + c]) > 24)) n++;
      return (4 * n) / p.length;
    },
    [a, b].map((png) => png.toString('base64')),
  );

export const setting = (page: Page, name: string) =>
  page.evaluate((key) => new URLSearchParams(location.hash.split('?')[1]).get(key), name);
