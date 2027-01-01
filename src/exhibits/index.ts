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
    | 'Strings and amplitudes'
    | 'Arithmetic tensor geometry';
  View: LazyExoticComponent<ComponentType<ExhibitProps>>;
}

const page = (
  id: string,
  title: string,
  hall: Exhibit['hall'],
  load: () => Promise<{ default: ComponentType<ExhibitProps> }>,
): Exhibit => ({ id, title, hall, View: lazy(load) });

const course = (
  id: string,
  title: string,
  load: () => Promise<{ default: ComponentType<ExhibitProps> }>,
): Exhibit => page(id, title, 'Arithmetic tensor geometry', load);

export const EXHIBITS: Exhibit[] = [
  page('universe', 'A closed universe', 'The shape of space', () => import('./universe/Universe')),
  page('surgery', 'The Dehn surgery dial', 'The shape of space', () => import('./surgery/Surgery')),
  page('curve', 'The sphere-filling curve', 'The shape of space', () => import('./curve/Curve')),
  page(
    'geometries',
    'A map of geometries',
    'The shape of space',
    () => import('./geometries/Geometries'),
  ),
  page('tower', 'A tower of tori', 'The shape of space', () => import('./tower/Tower')),
  page('flow', 'Geometry that flows', 'The shape of space', () => import('./flow/Flow')),
  page(
    'quasicircle',
    'A circle bent to the edge',
    'The shape of space',
    () => import('./quasicircle/Quasicircle'),
  ),
  page('eversion', 'A sphere turned inside out', 'Surfaces', () => import('./eversion/Eversion')),
  page(
    'hopf',
    'Hopf fibres and hopfions',
    'Knots and four dimensions',
    () => import('./hopf/Hopf'),
  ),
  page('moves', 'Five moves, not six', 'Knots and four dimensions', () => import('./moves/Moves')),
  page(
    'exotic',
    'An exotic 4-sphere',
    'Knots and four dimensions',
    () => import('./exotic/Exotic'),
  ),
  page(
    'stirring',
    'Stirring with three rods',
    'Knots and four dimensions',
    () => import('./stirring/Stirring'),
  ),
  page('horizon', 'The cosmic horizon', 'Spacetimes', () => import('./horizon/Horizon')),
  page('mirror', 'The mirror at infinity', 'Spacetimes', () => import('./mirror/Mirror')),
  page(
    'blackhole',
    'A black hole made by gluing',
    'Spacetimes',
    () => import('./blackhole/Blackhole'),
  ),
  page(
    'entanglement',
    'Entanglement as area',
    'Spacetimes',
    () => import('./entanglement/Entanglement'),
  ),
  page('loops', 'The loops of a torus', 'Surfaces', () => import('./loops/Loops')),
  page('twins', 'Bonnet’s twins', 'Surfaces', () => import('./twins/Twins')),
  page('corrugated', 'The flat torus', 'Surfaces', () => import('./corrugated/Corrugated')),
  page('minimal', 'Minimal surfaces', 'Surfaces', () => import('./minimal/Minimal')),
  page('insulator', 'Topological matter', 'Matter', () => import('./insulator/Insulator')),
  page('hyperbolic', 'Hyperbolic matter', 'Matter', () => import('./hyperbolic/Hyperbolic')),
  page(
    'conifold',
    'Where a space pinches',
    'Strings and amplitudes',
    () => import('./conifold/Conifold'),
  ),
  page(
    'cosmos',
    'Polytopes of the cosmos',
    'Strings and amplitudes',
    () => import('./cosmos/Cosmos'),
  ),
  page('drum', 'Hearing a surface', 'Surfaces', () => import('./drum/Drum')),
  page(
    'quintic',
    'A slice of a Calabi–Yau space',
    'Strings and amplitudes',
    () => import('./quintic/Quintic'),
  ),
  course('stencils', 'Three stencils', () => import('./stencils/Stencils')),
  course('price', 'The price of a shared bit', () => import('./price/Price')),
  course('rules', 'The rules of a fair price', () => import('./rules/Rules')),
  course('tables', 'Same ranks, different price', () => import('./tables/Tables')),
  course('matrices', 'Multiplying matrices', () => import('./matrices/Matrices')),
  course('small', 'Small in two ways', () => import('./small/Small')),
  course('places', 'Every prime at once', () => import('./places/Places')),
  course('roots', 'Roots that repeat', () => import('./roots/Roots')),
  course('abc', 'Addition against primes', () => import('./abc/Abc')),
  course('words', 'Words and papers', () => import('./words/Words')),
];

/** The course in its order: the chapters, and after them the page with the words and the papers. */
export const COURSE = EXHIBITS.filter((e) => e.hall === 'Arithmetic tensor geometry');
/** The number of a chapter, from 1; 0 for what is none. */
export const chapter = (id: string) =>
  id === 'words' ? 0 : COURSE.findIndex((e) => e.id === id) + 1;
