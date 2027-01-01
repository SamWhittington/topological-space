/** The words of this course beside those of the papers. */
export interface Word {
  ours: string;
  theirs: string;
  means: string;
  /** The chapter that shows it. */
  id: string;
}

export const WORDS: Word[] = [
  {
    ours: 'table with several indices',
    theirs: 'tensor',
    means: 'Numbers arranged along three or more directions. With two directions it is a matrix.',
    id: 'tables',
  },
  {
    ours: 'person, and where they stand',
    theirs: 'site',
    means: 'All indices that one person can work on together, and their place in the plane.',
    id: 'price',
  },
  {
    ours: 'shared word with d values',
    theirs: 'diagonal tensor D(d), unit tensor, GHZ state',
    means: 'Everyone shows the same one of d values. Its logarithm is the number of shared bits.',
    id: 'stencils',
  },
  {
    ours: 'wire with d values',
    theirs: 'D(d) between two sites, identity matrix',
    means: 'A shared word of two people.',
    id: 'stencils',
  },
  {
    ours: 'work that everyone does alone; stencil',
    theirs: 'tensor restriction, X ⪯ T',
    means: 'A linear map for each person. A stencil is one that only keeps or drops.',
    id: 'stencils',
  },
  {
    ours: 'both at once',
    theirs: 'tensor product ⊗',
    means: 'Two tables next to each other, with pairs as indices.',
    id: 'rules',
  },
  {
    ours: 'one or the other',
    theirs: 'direct sum ⊕',
    means: 'Two tables in separate blocks. Everyone knows which block is on.',
    id: 'rules',
  },
  {
    ours: 'number of values that a table counts as',
    theirs: 'spectral point φ; all of them: asymptotic spectrum',
    means:
      'A count that multiplies for both at once, adds for one or the other, and never rises by work alone.',
    id: 'rules',
  },
  {
    ours: 'fair price',
    theirs: 'H = Δ log φ, geometric tensor functional',
    means: 'The logarithm of such a count, scaled so that wires cost their lengths.',
    id: 'rules',
  },
  {
    ours: 'many copies at a time',
    theirs: 'asymptotic restriction',
    means: 'What is possible for long words, counted for each letter.',
    id: 'rules',
  },
  {
    ours: 'half the way round',
    theirs: 'mean width W(S), diversity Δ(S)',
    means:
      'The price of a shared bit in the plane: half the length of a band pulled tight round the people.',
    id: 'price',
  },
  {
    ours: 'one person against the others',
    theirs: 'cut, flattening, flattening rank',
    means:
      'The table read as a matrix. Its rank is a count that obeys the rules but does not know the plane.',
    id: 'tables',
  },
  {
    ours: 'number of multiplications',
    theirs: 'rank R(T)',
    means: 'The least number of simple tables that add up to the table.',
    id: 'matrices',
  },
  {
    ours: 'the power in n to the power …',
    theirs: 'exponent ω',
    means: 'How fast the work for matrices grows with their size.',
    id: 'matrices',
  },
  {
    ours: 'whole turns',
    theirs: 'error G, divisible by 2^q',
    means: 'Changes that a counter with q binary digits does not see.',
    id: 'small',
  },
  {
    ours: 'a little push',
    theirs: 'error L or E, small in norm',
    means: 'Changes that rounding does not see.',
    id: 'small',
  },
  {
    ours: 'binary places',
    theirs: 'b, for entries in 2^(−b) Z',
    means: 'Digits behind the point. The trick with two errors has to pay with them.',
    id: 'small',
  },
  {
    ours: 'size at a prime',
    theirs: 'p-adic absolute value',
    means: 'Small if the prime divides the number often.',
    id: 'places',
  },
  {
    ours: 'place',
    theirs: 'place v of a number field',
    means: 'A way to measure size: the ordinary one, or one for each prime.',
    id: 'places',
  },
  {
    ours: 'price at a place',
    theirs: 'local functional P at v',
    means: 'A price that also counts how large the entries are at this place.',
    id: 'places',
  },
  {
    ours: 'the staircase never ends below the floor',
    theirs: 'adelic comparison',
    means: 'The prices at all places together lie, on average, not below the common price.',
    id: 'places',
  },
  {
    ours: 'height',
    theirs: 'logarithmic height h(T)',
    means: 'The size of a table at all places together.',
    id: 'places',
  },
  {
    ours: 'W, which carries the extra beads',
    theirs: 'Wronskian',
    means: 'One polynomial that has a root wherever a root of the sum repeats.',
    id: 'roots',
  },
  {
    ours: 'product of the primes',
    theirs: 'radical rad(abc)',
    means: 'Each prime that divides the number, taken once.',
    id: 'abc',
  },
  {
    ours: 'hidden mark',
    theirs: 'distinguished position, tensor X(m)',
    means: 'One table in a row is different, and only one person knows which.',
    id: 'abc',
  },
];
