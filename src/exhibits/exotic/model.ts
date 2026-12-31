/**
 * What the pictures of the construction rest on. An open piece of C^2 has eight ends, called faces V0..V3 and
 * H0..H3. Two copies of it, + and -, are glued along them, corners are filled, the exchange of the copies is
 * divided out, and a torus is taken out and turned back in. The tests derive these tables from the formulas.
 */
export type Face = `${'V' | 'H'}${0 | 1 | 2 | 3}`;
export type Copy = '+' | '-';
export type Door = `${Face}${Copy}`;

/** The pairs of doors that open on one another. */
export const PAIRS: readonly (readonly [Door, Door])[] = [
  ['V1+', 'V0+'],
  ['V1-', 'V0-'],
  ['H0+', 'H1-'],
  ['H1+', 'H0-'],
  ['V2+', 'V2-'],
  ['V3+', 'V3-'],
  ['H2+', 'H2-'],
  ['H3+', 'H3-'],
];

export const partner = (door: Door): Door => {
  const pair = PAIRS.find((p) => p.includes(door))!;
  return pair[0] === door ? pair[1] : pair[0];
};

/**
 * The ways round the corners: each step goes within a copy from one door to a neighbouring one, through that, and
 * on from the door behind it. After three or four steps one is back.
 */
export const ROUNDS: readonly (readonly (readonly [from: Door, to: Door])[])[] = [
  [
    ['V3+', 'V1+'],
    ['V0+', 'H1+'],
    ['H0-', 'V3-'],
  ],
  [
    ['V3-', 'V1-'],
    ['V0-', 'H1-'],
    ['H0+', 'V3+'],
  ],
  [
    ['V0+', 'V2+'],
    ['V2-', 'H3-'],
    ['H3+', 'V1+'],
  ],
  [
    ['V0-', 'V2-'],
    ['V2+', 'H3+'],
    ['H3-', 'V1-'],
  ],
  [
    ['H0+', 'H2+'],
    ['H2-', 'H0-'],
    ['H1+', 'H3+'],
    ['H3-', 'H1-'],
  ],
  [
    ['H2+', 'V0+'],
    ['V1+', 'H2+'],
    ['H2-', 'V1-'],
    ['V0-', 'H2-'],
  ],
  [
    ['H0+', 'V2+'],
    ['V2-', 'H0-'],
    ['H1+', 'V3+'],
    ['V3-', 'H1-'],
  ],
];

/** Everything that can be shown at the doors: the pairs, then the rounds. */
export const STOPS = PAIRS.length + ROUNDS.length;

/**
 * The turn with which the torus is put back, on its two circles that matter: first the one along it, then the
 * small one round it. At 0 nothing is turned, and at 1 it is the matrix (3 1; -1 0). Between, powers of it.
 */
export function turned(
  share: number,
): readonly [readonly [number, number], readonly [number, number]] {
  const large = (3 + Math.sqrt(5)) / 2;
  const [up, down] = [large ** share, large ** -share];
  const [a, b] = [(up - down) / Math.sqrt(5), (up / large - down * large) / Math.sqrt(5)];
  // a M - b, where M is the matrix: at 1 this is M.
  return [
    [3 * a - b, a],
    [-a, -b],
  ];
}
