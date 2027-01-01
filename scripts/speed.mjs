/**
 * Frame times on this machine's graphics card, while the sky turns: npm run speed
 * Needs the built site (npm run build). Prints, for each page, the time between frames and that until the
 * card has drawn one, in ms, and the share of the full resolution, along each side, that the picture is drawn at while it moves.
 */
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const SPACES = 'torus quarter wendt quaternion octahedral poincare seifert weeks meyerhoff'.split(
  ' ',
);
const ALL = [
  ...SPACES.map((space) => `universe?space=${space}`),
  'surgery',
  'surgery?p=5&q=1',
  'curve',
  'horizon?runs=off',
  'horizon?runs=off&time=2',
  'mirror?runs=on',
  'flow?runs=on&balls=4',
  'quintic?runs=on&degree=9',
  'conifold?runs=on',
  'loops?runs=on',
  'twins?runs=on',
  'moves?runs=on',
  'corrugated?runs=on&steps=3',
  'exotic?runs=on',
  'exotic?runs=on&part=piece',
  'blackhole?height=1.2',
  'entanglement?runs=on',
  'drum?runs=on&surface=star',
  'geometries',
  'geometries?k=0.75&t=0.4330127',
  'tower',
  'price?runs=on',
  'quasicircle?runs=on&bend=0.9',
  'stirring?runs=on&time=12',
  'cosmos?runs=on',
  'hyperbolic?runs=on',
  'hyperbolic?runs=on&lattice=kagome&ring=on',
  'insulator?runs=on',
  'minimal?family=schwarz&runs=on',
  'minimal?family=costa&runs=on',
  'eversion?runs=on',
  'hopf?runs=on',
  'hopf?runs=on&knot=2-3&family=sphere',
];
/** All pages, or those that begin with a word given: npm run speed surgery */
const pages = ALL.filter((name) => name.startsWith(process.argv[2] ?? ''));
const server = await preview({ preview: { port: 0 } });
const [url] = server.resolvedUrls.local;
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=metal', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1512, height: 982 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
});
// The browser may offer frames sooner than the card can draw them, so its own time is taken too.
await page.addInitScript(() => {
  window.drawing = [];
  const submit = GPUQueue.prototype.submit;
  GPUQueue.prototype.submit = function (...work) {
    const started = performance.now();
    submit.apply(this, work);
    this.onSubmittedWorkDone().then(() => window.drawing.push(performance.now() - started));
  };
});
for (const name of pages) {
  await page.goto('about:blank');
  await page.goto(`${url}#/${name}`);
  await page.locator('canvas').waitFor({ timeout: 8000 });
  await page.getByRole('application').focus();
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(3600);
  const [gaps, drawing] = await page.evaluate(async () => {
    const times = [];
    window.drawing = [];
    for (let i = 0; i < 120; i++) times.push(await new Promise(requestAnimationFrame));
    return [times.slice(1).map((t, i) => t - times[i]), window.drawing];
  });
  const scale = await page.locator('canvas').getAttribute('data-scale');
  await page.keyboard.up('ArrowLeft');
  const at = (times, share) =>
    times.sort((a, b) => a - b)[Math.floor(times.length * share)].toFixed(1);
  console.log(
    `${name.padEnd(26)} frames ${at(gaps, 0.5)} (95%: ${at(gaps, 0.95)})  card ${at(drawing, 0.5)}  resolution ${scale}`,
  );
}
await browser.close();
await server.close();
