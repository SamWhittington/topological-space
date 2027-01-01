/** The register: an exhibit is a folder and a line here. */
import { type ComponentType, lazy, type LazyExoticComponent } from 'react';
import type { Settings } from '../shell/address';

export interface ExhibitProps {
  settings: Settings;
  /** Records in the address what differs from the start. */
  onSettings(settings: Settings): void;
}

export interface Exhibit {
  id: string;
  title: string;
  /** What it is about, in the menu. */
  hall:
    | 'The shape of space'
    | 'Surfaces'
    | 'Knots and four dimensions'
    | 'Spacetimes'
    | 'Matter'
    | 'Strings and amplitudes';
  View: LazyExoticComponent<ComponentType<ExhibitProps>>;
}

export const EXHIBITS: Exhibit[] = [
  {
    id: 'universe',
    title: 'A closed universe',
    hall: 'The shape of space',
    View: lazy(() => import('./universe/Universe')),
  },
  {
    id: 'surgery',
    title: 'The Dehn surgery dial',
    hall: 'The shape of space',
    View: lazy(() => import('./surgery/Surgery')),
  },
  {
    id: 'curve',
    title: 'The sphere-filling curve',
    hall: 'The shape of space',
    View: lazy(() => import('./curve/Curve')),
  },
  {
    id: 'geometries',
    title: 'A map of geometries',
    hall: 'The shape of space',
    View: lazy(() => import('./geometries/Geometries')),
  },
  {
    id: 'tower',
    title: 'A tower of tori',
    hall: 'The shape of space',
    View: lazy(() => import('./tower/Tower')),
  },
  {
    id: 'flow',
    title: 'Geometry that flows',
    hall: 'The shape of space',
    View: lazy(() => import('./flow/Flow')),
  },
  {
    id: 'quasicircle',
    title: 'A circle bent to the edge',
    hall: 'The shape of space',
    View: lazy(() => import('./quasicircle/Quasicircle')),
  },
  {
    id: 'eversion',
    title: 'A sphere turned inside out',
    hall: 'Surfaces',
    View: lazy(() => import('./eversion/Eversion')),
  },
  {
    id: 'hopf',
    title: 'Hopf fibres and hopfions',
    hall: 'Knots and four dimensions',
    View: lazy(() => import('./hopf/Hopf')),
  },
  {
    id: 'moves',
    title: 'Five moves, not six',
    hall: 'Knots and four dimensions',
    View: lazy(() => import('./moves/Moves')),
  },
  {
    id: 'exotic',
    title: 'An exotic 4-sphere',
    hall: 'Knots and four dimensions',
    View: lazy(() => import('./exotic/Exotic')),
  },
  {
    id: 'stirring',
    title: 'Stirring with three rods',
    hall: 'Knots and four dimensions',
    View: lazy(() => import('./stirring/Stirring')),
  },
  {
    id: 'horizon',
    title: 'The cosmic horizon',
    hall: 'Spacetimes',
    View: lazy(() => import('./horizon/Horizon')),
  },
  {
    id: 'mirror',
    title: 'The mirror at infinity',
    hall: 'Spacetimes',
    View: lazy(() => import('./mirror/Mirror')),
  },
  {
    id: 'blackhole',
    title: 'A black hole made by gluing',
    hall: 'Spacetimes',
    View: lazy(() => import('./blackhole/Blackhole')),
  },
  {
    id: 'entanglement',
    title: 'Entanglement as area',
    hall: 'Spacetimes',
    View: lazy(() => import('./entanglement/Entanglement')),
  },
  {
    id: 'loops',
    title: 'The loops of a torus',
    hall: 'Surfaces',
    View: lazy(() => import('./loops/Loops')),
  },
  {
    id: 'twins',
    title: 'Bonnet’s twins',
    hall: 'Surfaces',
    View: lazy(() => import('./twins/Twins')),
  },
  {
    id: 'corrugated',
    title: 'The flat torus',
    hall: 'Surfaces',
    View: lazy(() => import('./corrugated/Corrugated')),
  },
  {
    id: 'minimal',
    title: 'Minimal surfaces',
    hall: 'Surfaces',
    View: lazy(() => import('./minimal/Minimal')),
  },
  {
    id: 'insulator',
    title: 'Topological matter',
    hall: 'Matter',
    View: lazy(() => import('./insulator/Insulator')),
  },
  {
    id: 'hyperbolic',
    title: 'Hyperbolic matter',
    hall: 'Matter',
    View: lazy(() => import('./hyperbolic/Hyperbolic')),
  },
  {
    id: 'conifold',
    title: 'Where a space pinches',
    hall: 'Strings and amplitudes',
    View: lazy(() => import('./conifold/Conifold')),
  },
  {
    id: 'cosmos',
    title: 'Polytopes of the cosmos',
    hall: 'Strings and amplitudes',
    View: lazy(() => import('./cosmos/Cosmos')),
  },
  {
    id: 'drum',
    title: 'Hearing a surface',
    hall: 'Surfaces',
    View: lazy(() => import('./drum/Drum')),
  },
  {
    id: 'quintic',
    title: 'A slice of a Calabi–Yau space',
    hall: 'Strings and amplitudes',
    View: lazy(() => import('./quintic/Quintic')),
  },
];
