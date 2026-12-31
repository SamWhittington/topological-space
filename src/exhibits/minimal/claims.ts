import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'Every surface here bends as much one way as the other at each of its points, as a film of soap does. Not all would hold as a film: this catenoid is so long that it would snap.',
    status: 'checked',
    test: 'have mean curvature zero, and bend without stretching or tilting',
  },
  {
    text: 'Cut open along one line, a catenoid bends into one turn of a helicoid, and at every moment it is a minimal surface. No length along it changes, and its normals stay as they are.',
    status: 'checked',
    test: 'have mean curvature zero, and bend without stretching or tilting',
  },
  {
    text: 'The same bending joins two surfaces of Schwarz that repeat forever in three directions. On the way, 38.01° from D, all loops close once more: that is the gyroid, which Schoen found around 1970.',
    status: 'checked',
    source: {
      cite: 'Schoen, Reflections concerning triply-periodic minimal surfaces',
      url: 'https://doi.org/10.1098/rsfs.2012.0023',
    },
    test: 'repeat in three directions, with the areas known for their cells',
  },
  {
    text: 'The gyroid never cuts itself, and parts space into two mazes that never meet.',
    status: 'theorem',
    source: {
      cite: 'Große-Brauckmann and Wohlgemuth, The gyroid is embedded and has constant mean curvature companions',
      url: 'https://doi.org/10.1007/BF01261761',
    },
  },
  {
    text: 'Costa’s surface is a torus with three points moved to infinity. Counted by area, its normals cover the sphere three times.',
    status: 'checked',
    source: {
      cite: 'Costa, Example of a complete minimal immersion in R³ of genus one and three embedded ends',
      url: 'https://doi.org/10.1007/BF02584707',
    },
    test: 'has total curvature -12 pi: its normals cover the sphere three times',
  },
];
