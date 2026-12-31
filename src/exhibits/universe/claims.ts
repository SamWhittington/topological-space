/** What the exhibit says. The numbers in these texts are computed. */
import { SPACES, type SpaceId } from '../../maths/spaces';
import type { Claim } from '../../shell/Claims';

const SPHERE = 2 * Math.PI ** 2;

export interface About {
  name: string;
  /** In units of the radius of curvature, or for a flat space of half the width of its cell. */
  volume: number;
  /** The first homology group: a free part of this rank, and cyclic groups of these orders. */
  homology: { rank: number; torsion: number[] };
  claims: Claim[];
}

const CONWAY = {
  cite: 'Conway and Rossetti, Describing the platycosms',
  url: 'https://arxiv.org/abs/math/0311476',
};

const quotient = (order: number): Claim => ({
  text: `The 3-sphere divided by a group of ${order} rotations of 4-space: light meets ${order} copies of each thing, and no more.`,
  status: 'checked',
  test: 'has the order that the text gives',
});

export const ABOUT: Record<SpaceId, About> = {
  torus: {
    name: '3-torus',
    volume: 8,
    homology: { rank: 3, torsion: [] },
    claims: [
      {
        text: 'Opposite walls are glued straight across. Only ten closed 3-manifolds are flat, and six of these can be oriented; this is the simplest.',
        status: 'theorem',
        source: CONWAY,
      },
    ],
  },
  quarter: {
    name: 'Quarter-turn space',
    volume: 8,
    homology: { rank: 1, torsion: [2] },
    claims: [
      {
        text: 'Like the 3-torus, but one pair of walls is glued after a quarter turn. In that direction each copy of you is turned a quarter further than the last.',
        status: 'checked',
        test: 'turns what passes the third pair of walls by a quarter',
      },
    ],
  },
  wendt: {
    name: 'Hantzsche–Wendt space',
    volume: 4 * Math.SQRT2,
    homology: { rank: 0, torsion: [4, 4] },
    claims: [
      {
        text: 'Every wall is glued by a half turn with a shift. It is the only closed flat 3-manifold with a finite first homology group.',
        status: 'theorem',
        source: CONWAY,
      },
    ],
  },
  quaternion: {
    name: 'Quaternion space',
    volume: SPHERE / 8,
    homology: { rank: 0, torsion: [2, 2] },
    claims: [quotient(8)],
  },
  octahedral: {
    name: 'Octahedral space',
    volume: SPHERE / 24,
    homology: { rank: 0, torsion: [3] },
    claims: [quotient(24)],
  },
  poincare: {
    name: 'Poincaré dodecahedral space',
    volume: SPHERE / 120,
    homology: { rank: 0, torsion: [] },
    claims: [
      quotient(120),
      {
        text: 'Homology cannot tell it from the 3-sphere. Only its loops do, so Poincaré had to ask about them.',
        status: 'checked',
        test: 'has the homology that the text gives',
      },
      {
        text: 'In 2003 it was proposed as the shape of our universe. Later searches of the cosmic microwave background found no sign of it, though other shapes remain possible.',
        status: 'observation',
        source: {
          cite: 'Planck 2013 results XXVI; the proposal is Luminet et al., Nature 425, 593',
          url: 'https://arxiv.org/abs/1303.5086',
        },
      },
    ],
  },
  seifert: {
    name: 'Seifert–Weber space',
    volume: 11.1990647,
    homology: { rank: 0, torsion: [5, 5, 5] },
    claims: [
      {
        text: 'Opposite walls of a dodecahedron, glued after three tenths of a turn. It was among the first closed hyperbolic 3-manifolds to be found.',
        status: 'theorem',
        source: {
          cite: 'Weber and Seifert, Die beiden Dodekaederräume',
          url: 'https://doi.org/10.1007/BF01474572',
        },
      },
    ],
  },
  weeks: {
    name: 'Weeks manifold',
    volume: 0.9427073,
    homology: { rank: 0, torsion: [5, 5] },
    claims: [
      {
        text: 'The smallest of all closed hyperbolic 3-manifolds that can be oriented.',
        status: 'theorem',
        source: {
          cite: 'Milley, Minimum-volume hyperbolic 3-manifolds',
          url: 'https://arxiv.org/abs/0809.0346',
        },
      },
    ],
  },
  meyerhoff: {
    name: 'Meyerhoff manifold',
    volume: 0.9813688,
    homology: { rank: 0, torsion: [5] },
    claims: [
      {
        text: 'Made by surgery of slope 5 on the figure-eight knot.',
        status: 'theorem',
        source: {
          cite: 'Meyerhoff, A lower bound for the volume of hyperbolic 3-manifolds',
          url: 'https://doi.org/10.4153/CJM-1987-053-6',
        },
      },
      {
        text: 'Among closed hyperbolic 3-manifolds that can be oriented it is the second smallest known.',
        status: 'observation',
        source: {
          cite: 'Milley, Minimum-volume hyperbolic 3-manifolds',
          url: 'https://arxiv.org/abs/0809.0346',
        },
      },
    ],
  },
};

/** What curvature does to the sky. */
export const CURVATURE: Record<-1 | 0 | 1, Claim[]> = {
  '0': [
    {
      text: 'The number of lamps within a distance grows as its cube.',
      status: 'checked',
      test: 'counts the lamps in sight, on average over all places',
    },
  ],
  '1': [
    {
      text: 'Light spreads only for a quarter of the way round, then closes in again. At a distance of π it meets in one point, and in these three spaces that point is you: behind everything else your own craft fills the sky.',
      status: 'checked',
      test: 'brings light back to where it began at a distance of π',
    },
  ],
  '-1': [
    {
      text: 'The number of lamps within a distance grows exponentially: hyperbolic space has far more room.',
      status: 'checked',
      test: 'counts the lamps in sight, on average over all places',
    },
    {
      text: 'The topology alone fixes every length in it, in radii of curvature.',
      status: 'theorem',
      source: {
        cite: 'Mostow, Quasi-conformal mappings in n-space',
        url: 'https://doi.org/10.1007/BF02684590',
      },
    },
  ],
};

export const ALL_CLAIMS: Claim[] = [
  ...SPACES.flatMap((id) => ABOUT[id].claims),
  ...Object.values(CURVATURE).flat(),
];
