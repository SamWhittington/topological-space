import type { Claim } from '../../shell/Claims';

const SCOTT = {
  cite: 'Scott, The geometries of 3-manifolds',
  url: 'https://doi.org/10.1112/blms/15.5.401',
};

export const CLAIMS: Claim[] = [
  {
    text: 'You are in a closed space. Each floor is one and the same torus: walk along it, and you come back. Climb a storey, and you come back too, but there the matrix has mixed the two ways round.',
    status: 'checked',
    test: 'is glued so that no length changes, and each storey fits the next',
  },
  {
    text: 'Add the top left number of the matrix, a, and the bottom right one, d: the sum decides the geometry. Between −2 and 2 the space is flat. At 2 or −2 it is Nil, or flat if the other two numbers are 0. Beyond that it is Sol, the last on the usual list of Thurston’s eight.',
    status: 'theorem',
    source: SCOTT,
    test: 'has its geometry from the trace of the matrix',
  },
  {
    text: 'In Sol, whoever climbs sees the posts draw apart one way and together the other, both by the factor e, about 2.718, for each unit of height. After one storey the torus fits itself again.',
    status: 'checked',
    test: 'is glued so that no length changes, and each storey fits the next',
  },
  {
    text: 'Sol has the fewest symmetries of the eight. Only eight motions, mirrors among them, leave a point of it where it is.',
    status: 'theorem',
    source: SCOTT,
  },
  {
    text: 'The light takes the geodesics of each space. It has been followed step by step, and compared with paths that were computed from the lengths alone.',
    status: 'checked',
    test: 'has rays that go where the metric sends them',
  },
];
