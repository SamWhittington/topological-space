# Topological Space

![Topological Space: the gasket of Apollonius on a sphere, Hopf fibres, and a slice of a Calabi–Yau space](docs/images/banner.jpg)

Step inside the spaces of modern topology, geometry and physics. Interactive, in the browser, and
exact wherever a picture can be.

**Live:** https://samwhittington.github.io/topological-space/

## What there is

| Hall                       | Exhibits                                                                                                                                                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The shape of space         | A closed universe · The Dehn surgery dial · The sphere-filling curve · A map of geometries · A tower of tori · Geometry that flows · A circle bent to the edge                                                                                                                           |
| Surfaces                   | A sphere turned inside out · Minimal surfaces · The loops of a torus · Hearing a surface · The flat torus · Bonnet’s twins                                                                                                                                                               |
| Knots and four dimensions  | Hopf fibres and hopfions · An exotic 4-sphere · Five moves, not six · Stirring with three rods                                                                                                                                                                                           |
| Spacetimes                 | The cosmic horizon · The mirror at infinity · A black hole made by gluing · Entanglement as area                                                                                                                                                                                         |
| Matter                     | Topological matter · Hyperbolic matter                                                                                                                                                                                                                                                   |
| Strings and amplitudes     | A slice of a Calabi–Yau space · Where a space pinches · Polytopes of the cosmos                                                                                                                                                                                                          |
| Arithmetic tensor geometry | A course in nine chapters: Three stencils · The price of a shared bit · The rules of a fair price · Same ranks, different price · Multiplying matrices · Small in two ways · Every prime at once · Roots that repeat · Addition against primes · and a page with the words of the papers |

[PLAN.md](PLAN.md) has the research behind them all.

## How it is made

- **Exact light.** Where you are inside a space, rays follow its geodesics: by closed formulas, in one form
  for all curvatures, and only in the tower of tori step by step, held against its metric.
- **WebGPU, or WebGL 2 where there is none,** from the same shader source.
- **Statements are data.** Each claim in the panel rests on a source or a test, and names it.
- **Checked from outside.** Models against published numbers, shaders against slow programs that share
  none of their formulas, pictures against one set for all browsers.

## Running it

You need [Node.js](https://nodejs.org) 22 or later.

```sh
npm install
npm run dev
```

| Command             | What it does                                             |
| ------------------- | -------------------------------------------------------- |
| `npm run build`     | Check the types and build the static site                |
| `npm run lint`      | Style, layers, size of files, unused code                |
| `npm run test:unit` | The mathematics, and every statement                     |
| `npm run test:gpu`  | The shaders, against independent programs                |
| `npm run test:e2e`  | The built site in Chromium, Firefox, WebKit, and a phone |
| `npm run speed`     | Frame times on this machine's graphics card              |

The tests in browsers need them once: `npx playwright install`.

## Layout

```
src/maths/      the mathematics: pure functions in 64 bits, which import nothing else
src/engines/    the shaders that carry exhibits, and the stage they draw on
src/exhibits/   one folder for each exhibit, and a line in the register
src/shell/      the page around them: address, statements
```

## Licence

GNU Affero General Public License v3.0. See [LICENSE](LICENSE).
