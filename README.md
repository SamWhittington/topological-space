# Topological Space

Step inside the spaces of modern topology, geometry and physics. Interactive, in the browser, and
exact wherever a picture can be.

**Live:** https://samwhittington.github.io/topological-space/

## What there is

**A closed universe.** Fly through nine closed 3-manifolds: flat, spherical and hyperbolic. Space ends
nowhere in them, yet each is finite, so light comes round and you see yourself from behind, again and
again. One dial sets how far you can see. The walls show how the space is glued.

This is the first of 24 exhibits. [PLAN.md](PLAN.md) has the rest, and the research behind them.

## How it is made

- **Exact light.** Rays are followed along geodesics by closed formulas, in one form for all three
  curvatures, and carried back into the cell at every wall. So 32 bits are enough at any distance.
- **WebGPU, or WebGL 2 where there is none,** from the same shader source.
- **Statements are data.** Each sentence of mathematics names the theorem, or the test, that it rests on.
- **Checked from outside.** Cells against published volumes and homology groups, the shader against a
  ray-marcher that shares none of its formulas, pictures against one set for all browsers.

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
