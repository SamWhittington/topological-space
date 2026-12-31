import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Take a closed 3-manifold in which no way round makes you your mirror image. Cut it along spheres and tori in the right way, fill the holes of the spheres with balls, and every piece has one of eight geometries. Thurston conjectured it, and Perelman proved it.',
    status: 'theorem',
    source: {
      cite: 'Scott, The geometries of 3-manifolds; Perelman, Ricci flow with surgery on three-manifolds',
      url: 'https://doi.org/10.1112/blms/15.5.401',
    },
  },
  {
    text: 'Six of the eight lie on this map: a surface that is curved like a sphere, flat, or hyperbolic, and over each of its points a line, or for the 3-sphere a circle. The other two are hyperbolic space and Sol.',
    status: 'theorem',
    source: {
      cite: 'Daniel, Isometric immersions into 3-dimensional homogeneous manifolds',
      url: 'https://doi.org/10.4171/CMH/86',
    },
  },
  {
    text: 'Where there is a twist, there is no level floor. Walk round a loop without climbing, and you come back above or below where you started, by twice the twist for each unit of area.',
    status: 'checked',
    test: 'lift you by twice the twist for each unit of area that you go round',
  },
  {
    text: 'The paths of light are exact geodesics of each space. On a map of the surface that keeps angles, each is an arc of a circle or a straight line.',
    status: 'checked',
    test: 'have rays that go where the metric sends them',
  },
];
