# Topological Space: research and plan

31 December 2026. A sibling of the Kac-Moody Atlas. Repository: `topological-space`.

## 1. The idea

A browser tool in which you **enter** the spaces of modern topology instead of looking at diagrams of
them. You fly through closed universes, turn a dial that performs Dehn surgery around you, watch light
refocus in anti-de Sitter space, and walk through the charts of an exotic 4-sphere.

Three rules decide what goes in:

1. **It is important**: a foundation of the field, or a result that experts are discussing now.
2. **It can be drawn truthfully.** Some great theorems have nothing to draw (section 7).
3. **Your hand changes something that matters.** Each exhibit has one main control, and that control is
   the mathematics: a surgery slope, a monodromy, a boost, a time.

## 2. What the research found

### What exists already

| Tool                                                       | What it does well                                             | What it leaves open                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 3-dimensional.space (Coulon, Matsumoto, Segerman, Trettel) | All eight Thurston geometries from inside, in the browser     | Own scenes need code; no surgery, flows or spacetimes                    |
| Cohomology fractals (Bachman, Schleimer, Segerman)         | Live fractals of hyperbolic 3-manifolds                       | Its authors report visible noise from about distance 10.5 in a deep zoom |
| SnapPy                                                     | The reference for hyperbolic 3-manifolds, with an inside view | Desktop and Python; hyperbolic only                                      |
| HyperRogue, RogueViz                                       | Very many geometries and tilings                              | Its browser version is reduced                                           |
| Rogue et al., arXiv 2307.15814                             | Playable de Sitter and anti-de Sitter space                   | 2+1 dimensions only                                                      |
| Curved Spaces (Weeks)                                      | A fine flight simulator for closed universes                  | Native apps only                                                         |

So drawing the eight geometries in a browser is **not** new. I found none that offers the following,
which is weaker than proof that none exists:

- moving continuously through Dehn surgery space while inside the manifold;
- a real-time inside view of **3+1**-dimensional de Sitter and anti-de Sitter space;
- an interactive view of an exotic 4-sphere;
- a statement on each picture of how exact it is.

### The frontier has just moved

In December 2026 the smooth Poincaré conjecture in dimension four was reported **false**. I read the
sources, because an error here would discredit the whole tool:

| Claim                                                               | Status on 31 December 2026                                                                                                                                                                                               |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An exotic 4-sphere exists                                           | Two Lean proofs that share no code (OpenAI, 4 December; Levent Alpöge at Anthropic, posted by Ciprian Manolescu, 7 December). Andrew Sutherland (MIT) replayed both through several independent checkers, and all passed |
| There are infinitely many, with other invariants (Khovanov, Yamabe) | Manuscripts only. I found no completed expert review                                                                                                                                                                     |
| Experts understand the argument                                     | Not yet. The group that posted the second proof says so itself                                                                                                                                                           |

The second construction is **fully explicit**: an open set in ℂ² with four curves removed, eight ends,
printed gluing maps, and one torus surgery of multiplicity three. That can be drawn.

### What I tested

Throwaway code on this machine (M4 Pro), to find out whether the plan can work:

| Question                                                | Result                                                                                                                                                                                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Can one shader serve every browser?                     | Yes. One TSL source gave the same picture in Chromium, Firefox and WebKit: 0.5% of pixels differ by more than 2 of 255, none by more than 16                                                                        |
| Is it fast enough?                                      | Seifert–Weber space, up to 48 cells deep, at 3024 × 1964: 6.6 ms (Chromium, WebGPU), 13 ms (WebKit, WebGPU), at most 17 ms on WebGL2, 25 ms in Firefox on WebGL2                                                    |
| Is 32-bit arithmetic honest in hyperbolic space?        | Yes, if each ray is carried back into the cell at every wall. Over 4,000 rays to distance 32, no pixel was displaced by more than 0.003 pixels. Without that, positions are lost by distance 12                     |
| Can 3+1 de Sitter and anti-de Sitter be traced exactly? | Yes. Light is a straight line in the ambient space, and a ball carried by a free observer is a quadric, so each hit is one quadratic equation. 3,000 random hits in each space agree with a separate check to 1e-11 |
| Are the printed exotic-sphere charts usable?            | Yes. The symmetry and all four families of corner identities hold to 1e-49 in 60-digit arithmetic. The gluing maps have since been checked, at sample points, by our tests                                          |
| Is the 2025 unknotting counterexample right?            | Yes. In SnapPy, five crossing changes take 7₁ # mirror(7₁) to the unknot, through the knots the paper names                                                                                                         |

Two problems showed up. Distant edges break into noise, so filtering by the ray's footprint must be in
the tracer from the start. And Playwright's Firefox fell back to WebGL2, so **WebGPU in Firefox is
untested** and needs a check by hand.

## 3. The exhibits

Twenty-four, in six halls. ★ marks the first release. "Oracle" is the independent fact that the tests
hold the exhibit to.

### Hall 1: The shape of space

|     | Exhibit                      | What you do                                                                                                                                                                                  | Oracle                                                                                                     |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| ★1  | **A closed universe**        | Fly through nine closed spaces, among them the 3-torus, Poincaré dodecahedral space, Seifert–Weber space and the Weeks manifold, and see yourself from behind. A map of the cell follows you | Volumes and homology groups: 2π²/120, 11.19906, 0.94271; trivial, (ℤ/5)³, (ℤ/5)²                           |
| 2   | **Eight geometries**         | Type a matrix of SL(2,ℤ). Its torus bundle appears around you, and the matrix decides the geometry: Euclidean, Nil or Sol. Product and SL₂ spaces beside it                                  | Closed-form geodesics against integration                                                                  |
| ★3  | **The Dehn surgery dial**    | Drag the slope on the figure-eight knot: space closes up through cone manifolds and lands on closed ones                                                                                     | Exceptional slopes 0, ±1, ±2, ±3, ±4, ∞; slope 5 is the Meyerhoff manifold, 0.981369 (confirmed in SnapPy) |
| ★4  | **The sphere-filling curve** | Look out from the figure-eight complement and extend your sight: the cohomology fractal sharpens towards the Cannon–Thurston map                                                             | Weights form a cocycle; brightness is continuous as you move                                               |
| ★5  | **Geometry that flows**      | Sculpt a dumbbell, release it under Ricci or mean curvature flow, and perform the surgery as the neck pinches                                                                                | Shrinking sphere and cylinder; neck radius² ~ 2(T − t) for Ricci flow                                      |
| 6   | **Bending a Fuchsian group** | Pull a round limit circle into a quasicircle, up to the edge where it fills the sphere                                                                                                       | Trace identities; discreteness tests                                                                       |

### Hall 2: Surfaces

|     | Exhibit                         | What you do                                                                                        | Oracle                                                           |
| --- | ------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ★7  | **Turning a sphere inside out** | Scrub the eversion by hand, in glass, cut open anywhere                                            | Immersed at every time; a quadruple point occurs (Max–Banchoff)  |
| 8   | **The surface workshop**        | Glue polygons, stretch and twist genus 2, watch geodesics and the universal cover respond          | McShane's identity; x² + y² + z² = xyz on the punctured torus    |
| 9   | **Hearing a surface**           | Strike a hyperbolic surface and hear its spectrum. Draw random ones and see the gap collect near ¼ | First eigenvalue of the Bolza surface, 3.83889                   |
| 10  | **Minimal surfaces**            | Bend catenoid to helicoid, open the Costa surface, walk inside a gyroid                            | Mean curvature 0; Costa total curvature −12π; Clifford torus 2π² |
| 11  | **The corrugated flat torus**   | Zoom into a C¹ isometric embedding: corrugations upon corrugations                                 | Lengths against the flat metric, with the error shown            |
| 12  | **Bonnet's twins**              | Two different tori with the same metric and mean curvature, probed at matching points              | Both forms compared at every vertex                              |

### Hall 3: Knots and four dimensions

|     | Exhibit                     | What you do                                                                                                                        | Oracle                                                    |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| ★13 | **Hopf fibres to hopfions** | Pick points on a sphere and their linked fibres light up. Change the fibration, then see the same linking in a magnet              | Linking numbers and the Hopf integral are integers        |
| 14  | **Five moves, not six**     | Untie 7₁ # mirror(7₁) in five crossing changes, where addition predicts six                                                        | The verified SnapPy sequence                              |
| 15  | **Stretching surfaces**     | Stir a fluid with three rods. The mixing pattern is a lamination, and its suspension is a close relative of the space in exhibit 4 | Stretch factor (3 + √5)/2 for σ₁σ₂⁻¹                      |
| ★16 | **The exotic 4-sphere**     | See section 4                                                                                                                      | Euler number 2 and trivial π₁, recomputed by our own code |

### Hall 4: Spacetimes

|     | Exhibit                        | What you do                                                                                                                          | Oracle                                             |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| ★17 | **de Sitter: the horizon**     | Release lamps and watch them redden and freeze at your horizon. Boost yourself. Close space into a dodecahedral universe             | Redshift and horizon formulas                      |
| ★18 | **Anti-de Sitter: the mirror** | Send a flash outward: it reaches infinity in finite time and refocuses. Throw a ball and it returns                                  | Refocusing after time π, for all directions        |
| 19  | **Black holes made by gluing** | Quotient anti-de Sitter space to get the BTZ hole, and in 3+1 dimensions a hole whose horizon is a genus-2 surface, seen from inside | Horizon length and area; no local curvature change |
| 20  | **Entanglement as area**       | Drag boundary intervals and see the Ryu–Takayanagi surface jump                                                                      | The jump for two intervals at cross-ratio ½        |

### Hall 5: Matter

|     | Exhibit                | What you do                                                                                                   | Oracle                                                     |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 21  | **Topological matter** | Tune a crystal through a transition: Berry curvature pours through the Brillouin torus and edge states appear | Lattice Chern numbers are exact integers                   |
| 22  | **Hyperbolic matter**  | Waves on the lattices built in superconducting circuits, {8,3} and {12,4}                                     | Site and edge counts of the devices (48 and 56; 56 and 60) |

### Hall 6: Strings and amplitudes

|     | Exhibit                         | What you do                                                                                             | Oracle                                          |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 23  | **Calabi–Yau and the conifold** | Turn a slice of the quintic; shrink a 3-sphere to a point and open a 2-sphere in its place              | The defining equation, at every vertex          |
| 24  | **Polytopes of the cosmos**     | Unfold the associahedron into the cosmohedron, whose facets organise the wavefunction of a toy universe | 44 facets, 114 edges, 72 vertices at six points |

**A thread to follow.** Exhibits 4 and 15 share a common quotient behind their two spaces. Exhibits 16 and 24 also
seem to meet: the exotic sphere is built around the complement of the complete quadrilateral, which is
the moduli space M₀,₅, whose real cells are the pentagons of the five-point amplitude. This is my
observation and will be checked before the site says it.

## 4. The exotic 4-sphere

The most exciting exhibit, and the easiest one to get wrong.

**What you see.** (a) The four curves removed from ℂ², as a three-dimensional slice that you rotate
through the fourth dimension. (b) The eight ends, each a circle bundle over a pair of pants. You walk
through a face and come out where the printed map sends you. (c) The final step, a torus cut out and
glued back with multiplicity three, as an animation under your control.

**What it says plainly.** The picture shows how the space is _built_. It cannot show that the space is
exotic: as a topological space it is the ordinary 4-sphere, and the difference is detected by counting
solutions of an equation.

**Conditions for release.**

1. Our own code checks every gluing map, and recomputes the Euler number 2 and the trivial fundamental
   group from the gluing data.
2. The verification status is checked again on the day, and shown with its date.
3. If a gap is found, the exhibit is withdrawn by deleting one folder and one line.

## 5. How it is built

**Stack.** As in km-atlas: strict TypeScript, React, Vite, Vitest, Playwright, GitHub Pages. One change:
three.js with **WebGPU and TSL**, falling back to WebGL2 from the same source. WebGPU was the faster
path in both browsers that offered it, though the WebGL2 times are upper bounds. The cost is about 220 kB
of compressed library instead of 130 kB.

**Six small engines carry all 24 exhibits:**

| Engine           | Method                                                | Exhibits                       |
| ---------------- | ----------------------------------------------------- | ------------------------------ |
| Cell tracer      | Rays through a glued cell, carried back at every wall | 1, 3, 4, 17                    |
| Light tracer     | Null lines against quadrics in 3+1 dimensions         | 17, 18, 19                     |
| Geodesic marcher | Closed-form Nil, Sol, SL₂ flows                       | 2                              |
| Surfaces         | Meshes and parametrisations, one set of materials     | 5, 7, 8, 10–12, 16, 20, 23, 24 |
| Curves           | Tubes in any geometry                                 | 8, 13–16                       |
| Fields           | Grid solvers and per-pixel functions                  | 5, 6, 9, 15, 21, 22            |

**Layout.**

```
src/maths/      pure functions in 64-bit, no imports from outside the folder
src/engines/    the six above; TSL only here
src/exhibits/   one folder each: model.ts, scene.ts, Panel.tsx, claims.ts
src/shell/      gallery, URL state, controls
```

An exhibit is one folder and one line in a register. A test removes each in turn and builds the rest,
so nothing can grow roots.

**Keeping code small.** Files up to 200 lines of code, enforced by lint. Unused exports
fail the build. A helper is shared only at its second use. Every milestone ends with a pass that only
deletes. (In km-atlas the single `api.ts` reached 1,534 lines; here each exhibit has its own contract.)

**How it looks and feels.**

- Light travels along the geodesics of the space, so shading and fog are part of the geometry.
- Pictures are filtered by ray footprint and gather samples at rest until they are print quality.
- A small set of materials (glass, brass, light) on the dark ground of km-atlas.
- The same gestures everywhere: drag turns, scroll moves, and the main control is a large dial.
- Each exhibit moves by itself within ten seconds, and stops when you touch it.
- Keyboard, touch and reduced motion from the first exhibit. The address reproduces the picture.

## 6. How correctness is guaranteed

The review of km-atlas is the best evidence available. Its guide had **389 findings, 69 of them plainly
wrong**. The views had far fewer, and one was a drawing call that WebGL refused with only a warning.
So text is tested as strictly as code here:

- **Claims are data.** Each sentence of mathematics or physics is an entry with its status (theorem,
  formally verified, preprint, conjecture, model), a source, and a check where one is possible. A claim
  with neither source nor check fails the build.
- **Numbers in text are computed**, with only the digits that are certain.
- **Every picture states its kind**: exact, approximate with a bound, or schematic.
- **The picture warns you** when a zoom goes beyond what 32-bit arithmetic can support.

| Layer                   | What it checks                                                                              | When                                        |
| ----------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Unit and property tests | Isometries, group relations, conserved quantities, random inputs                            | Every commit                                |
| Oracles                 | Stored values from SnapPy and separate high-precision programs, never from our own code     | Every commit                                |
| Shader against CPU      | The same rays in TSL and in 64-bit code                                                     | Every commit                                |
| Pictures                | Reference images with a tolerance, on WebGPU and WebGL2                                     | Every push                                  |
| End to end              | Every control, address, keyboard and touch path. Any console error **or GPU warning** fails | Every push, in Chromium, Firefox and WebKit |
| Speed                   | Frame times on a real graphics card                                                         | Every milestone                             |
| Adversarial review      | Someone who has not seen the code tries to refute each claim from its source                | Every exhibit                               |

The browser tests are split by exhibit and run side by side, so that a full run stays short.

**An exhibit is finished when** its oracles pass; it holds 60 frames a second at full resolution on the
M4 Pro with WebGPU; it works in three engines and by touch; the review has no open finding; and you have
looked at it and want to show it to someone.

## 7. Left out, and why

- **Kervaire invariant one in dimension 126, geometric Langlands, Pardon's MNOP theorem:** no honest
  picture of the result exists.
- **Kakeya in three dimensions, the noperthedron:** they draw well, but lie off the main line. They are
  the first reserves.
- **Reflection groups, honeycombs, cosmological billiards:** km-atlas has them. This site links there.
- **The 2026 claims on Yang–Mills:** not looked into beyond a headline.

## 8. Order of work

| Stage             | Contents                                                                                     | Ends when                                    |
| ----------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 0. Ground         | Repository, CI in three engines, shell, claims system, cell tracer with filtering, exhibit 1 | Exhibit 1 is finished by every measure above |
| 1. First release  | Exhibits 3, 4, 17, 18, then 13, 7, 5, then 16                                                | Eight more finished; site public             |
| 2. The halls fill | The other fifteen, engine by engine                                                          | Each finished before the next begins         |
| 3. Final audit    | Fresh review of every claim, speed and accessibility pass, deletion pass                     | No open finding                              |

Exhibit 1 is taken all the way first. If it is not stunning, better to learn that before building 23 more.

**Time.** A rough estimate of my own working time: 2–3 hours for stage 0, 8–12 for stage 1, 15–20 for
stage 2 and 3–5 for stage 3. Writing the code is the small part. Test runs, looking at pictures and
correcting them take most of it. Your reviews come on top.

**Commits.** As in km-atlas: author Sam Whittington with the GitHub noreply address, the personal SSH
key, one plain imperative sentence, no co-author line. This machine's global git identity is a different
one, so the identity is set in the repository before the first commit, and CI rejects any other author
or a co-author line.

**Learned from exhibit 1.** The figure-eight complement is finite in volume but not closed, so it waits
for exhibit 3. Neighbouring pixels are soon in different cells, and a graphics card pays for every branch
that any of them takes, so loops over candidates beat branches. On a sphere the tangent of a distance ends
at a quarter of the way round: only the independent ray-marcher noticed. All nine spaces hold 60 frames a
second at full resolution on the M4 Pro.

**Learned from the next sixteen.** Published numbers find what looking cannot: the areas of their cells
showed that two of Schwarz's surfaces had been swapped, and the known tones of Bolza's surface judge the
drum. A claim is measured before it is written: stirring the same way each time stretches _more_ than the
braid does, and drawing a surface out does not send its lowest tone to zero as far as we can see. A referee
found twenty faults in the texts of eight exhibits after all tests had passed. Six of the eight geometries
lie in one family with closed formulas, so exhibit 2 became a map of them.

**Learned from the last.** Exhibit 8 became the loops of a punctured torus, where a theorem can be read off the
dial: McShane's sum stays a half. Gluing polygons and genus 2 are left out. Exhibits 2 and 23 became two each. A torus that height changes by exp(z M) is flat, Nil or Sol by one and the same
geodesic equation, so one shader walks all torus bundles, and the matrix alone decides the geometry. A test
must be able to see the fault: Alexander's polynomial passed a knot that was drawn as its mirror image, and
Jones' did not. A module that exports a function called `then` is taken for a promise.

**The course on arithmetic tensor geometry** (January 2027) teaches a framework that OpenAI posted in November and
December 2026 as preprints. Each chapter has one picture that computes, and steps whose tasks the page checks. What
rests on those preprints alone is marked `preprint`. Chapters 1, 3 and 8 stand on finite counting and on theorems that
are older, chapters 6, 7 and 9 on exact arithmetic, so most of it stays true whatever becomes of the papers. Every step
also says the same in the words of the papers, and the last page has a glossary and a guide to reading them. Left out:
why Euclidean prices exist, and the proofs for zeta functions and periods, for which we found no truthful picture that
a hand can move.
A review before the release found most faults in words again, and one in a claim that our own test had confirmed: a
least cost must be searched by the rule by which the dial counts, and over everything that the sentence allows.

## 9. Risks

| Risk                                                                                 | Answer                                                                                                                    |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| The exotic sphere result fails under review                                          | Dated status; removable in one step; nothing depends on it                                                                |
| Slower graphics cards                                                                | Resolution adapts while moving, as in km-atlas. Not yet measured on any other machine                                     |
| Near cusps and surgery singularities rays become unstable, as published work reports | Limit the depth there, compare with 64-bit rays, and show the warning. My precision test covered one closed manifold only |
| WebGPU differs between browsers                                                      | WebGL2 from the same source is always tested                                                                              |
| Twenty-four exhibits dilute quality                                                  | Stage gates; an exhibit that does not reach the standard is dropped                                                       |

## 10. Still to be confirmed

- The corrugation formula and constants for exhibit 11. The paper's page could not be read.
- The eversion for exhibit 7. The minimax eversion is documented; a closed-form one would be simpler, and
  I have not confirmed a source.
- Publication status of the spectral gap theorem of Anantharaman and Monk (exhibit 9).
- Oracle values that I quoted from memory and did not recompute: Seifert–Weber volume, the Bolza eigenvalue,
  the Costa and Clifford values. Each is recomputed independently before a test relies on it.
- Licences: the cohomology fractals code shows none, so nothing is copied from it. Census data from
  SnapPy (GPL v2 or later) is compatible with the AGPL that km-atlas uses.

## Sources

**Exotic 4-spheres.** [Sutherland's verification](https://math.mit.edu/~drew/exotic4sphere/) ·
[Alpöge's Lean code and outline](https://github.com/manolesc/ExoticFourSphere) ·
[OpenAI scope note](https://github.com/openai/math/blob/main/lean/docs/381.md) ·
[Scientific American](https://www.scientificamerican.com/article/last-big-question-in-topology-solved-by-ai-through-infinite-hordes-of-exotic-spheres/) ·
[Quanta](https://www.quantamagazine.org/the-ai-avalanche-continues-to-sweep-over-math-20261211/)

**Geometry and topology.** [Ray-marching Thurston geometries](https://arxiv.org/abs/2010.15801) ·
[Cohomology fractals and Cannon–Thurston maps](https://arxiv.org/abs/2010.05840) ·
[Unknotting number is not additive](https://arxiv.org/abs/2506.24088) ·
[Compact Bonnet pairs](https://arxiv.org/abs/2110.06335) ·
[Multiplicity one for mean curvature flow](https://arxiv.org/abs/2312.02106) ·
[Generic mean curvature flow](https://arxiv.org/abs/2409.01463) ·
[Sphere eversions](https://arxiv.org/abs/math/9905020) ·
[Spectral gaps of hyperbolic surfaces](https://arxiv.org/abs/2502.12268)

**Physics.** [de Sitter and anti-de Sitter simulation](https://arxiv.org/abs/2307.15814) ·
[Cosmohedra](https://arxiv.org/abs/2412.19881) ·
[Hyperbolic lattices in superconducting circuits](https://arxiv.org/abs/2510.23827) ·
[Hopfions in FeGe](https://orbilu.uni.lu/handle/10993/68238)

**Tools.** [3-dimensional.space](http://www.3-dimensional.space/) · [SnapPy](https://snappy.computop.org/) ·
[HyperRogue](https://www.roguetemple.com/z/hyper/) · [Geometry Games](https://www.geometrygames.org/) ·
[WebGPU in browsers](https://web.dev/blog/webgpu-supported-major-browsers)
