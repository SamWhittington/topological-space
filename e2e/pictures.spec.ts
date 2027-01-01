/** What the exhibits look like: one picture each, the same for every browser. */
import { expect, picture, test } from './page';

const PICTURES: Record<string, string> = {
  mirror: 'mirror?runs=off&time=0.95',
  'mirror-far': 'mirror?runs=off&time=2.6&off=1.2&honeycomb=off',
  flow: 'flow?runs=off&time=0.76',
  'flow-ricci': 'flow?runs=off&time=0.5&law=ricci&balls=3',
  quintic: 'quintic?runs=off',
  conifold: 'conifold?runs=off',
  'conifold-two': 'conifold?runs=off&dial=0.6',
  loops: 'loops?runs=off&twist=0.6',
  'loops-one': 'loops?runs=off&only=9',
  twins: 'twins?runs=off',
  moves: 'moves?runs=off&time=0',
  'moves-last': 'moves?runs=off&time=4.2',
  corrugated: 'corrugated?runs=off&steps=3',
  'corrugated-one': 'corrugated?runs=off&steps=1',
  'exotic-piece': 'exotic?runs=off&part=piece',
  'exotic-doors': 'exotic?runs=off&stop=8',
  'exotic-torus': 'exotic?runs=off&part=torus&share=0.6',
  blackhole: 'blackhole?height=1.2',
  entanglement: 'entanglement?runs=off&distance=0.8',
  'entanglement-apart': 'entanglement?runs=off&distance=0.95',
  drum: 'drum?runs=off',
  'drum-star': 'drum?runs=off&surface=star&tone=9',
  nil: 'geometries',
  tower: 'tower',
  'tower-nil': 'tower?matrix=1.1.0.1',
  sphere3: 'geometries?k=0.75&t=0.4330127',
  sl2: 'geometries?k=-0.9&t=0.5',
  quasicircle: 'quasicircle?runs=off&bend=0.5',
  gasket: 'quasicircle?runs=off&bend=1&sheet=off',
  stirring: 'stirring?runs=off&time=5',
  'stirring-pair': 'stirring?runs=off&time=8&way=pair',
  cosmos: 'cosmos?runs=off&cut=1',
  associahedron: 'cosmos?runs=off&cut=0',
  hyperbolic: 'hyperbolic?runs=off',
  'hyperbolic-dodecagons': 'hyperbolic?runs=off&lattice=dodecagons',
  'hyperbolic-ring': 'hyperbolic?runs=off&lattice=kagome&ring=on',
  insulator: 'insulator?runs=off',
  'insulator-closed': 'insulator?runs=off&m=2&notch=off',
  minimal: 'minimal?runs=off&turn=0.9',
  'minimal-gyroid': 'minimal?runs=off&family=schwarz&turn=0.90730&soap=off',
  'minimal-costa': 'minimal?runs=off&family=costa',
  eversion: 'eversion?runs=off&time=-0.25',
  'eversion-boy': 'eversion?runs=off&time=0.1&symmetry=3&ribbons=on',
  'eversion-cut': 'eversion?runs=off&time=0&cut=0.45',
  hopf: 'hopf?runs=off',
  'hopf-trefoils': 'hopf?runs=off&knot=2-3&family=spiral&turn=0.4',
  hopfion: 'hopf?runs=off&magnet=on',
};

for (const [name, address] of Object.entries(PICTURES))
  test(`${name} looks as it did`, async ({ page }) => {
    await page.goto(`/#/${address}`);
    expect(await picture(page)).toMatchSnapshot(`${name}.png`, {
      threshold: 0.2,
      maxDiffPixelRatio: 0.03,
    });
  });
