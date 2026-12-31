import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Every closed 3-manifold in which each loop can be shrunk to a point is a 3-sphere. Perelman proved it, and with it Thurston’s picture of all 3-manifolds, by letting space flow by its Ricci curvature, the second choice here, and cutting it where it pinches.',
    status: 'theorem',
    source: {
      cite: 'Perelman, Ricci flow with surgery on three-manifolds; the flow is Hamilton’s',
      url: 'https://arxiv.org/abs/math/0303109',
    },
  },
  {
    text: 'A round sphere stays round and is gone after a finite time. The square of its radius falls evenly, in both flows.',
    status: 'checked',
    test: 'shrinks a round sphere as r^2 = R^2 - 4 t, and leaves it round',
  },
  {
    text: 'A thin neck closes before the rest is gone. A wide one does not: try it.',
    status: 'checked',
    test: 'cuts a thin neck and lets a wide one be',
  },
  {
    text: 'For nearly every closed surface that does not cross itself, only two things go wrong as it flows by its mean curvature: necks pinch and balls vanish.',
    status: 'theorem',
    source: {
      cite: 'Bamler and Kleiner, On the multiplicity one conjecture, with Chodosh, Choi, Mantoulidis and Schulze',
      url: 'https://arxiv.org/abs/2312.02106',
    },
  },
];
