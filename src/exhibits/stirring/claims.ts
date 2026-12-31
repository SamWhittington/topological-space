import type { Claim } from '../../shell/Claims';

export const CLAIMS: Claim[] = [
  {
    text: 'What stirs the fluid is the braid that the rods make. Whatever the fluid is, however thick or fast, a thread in it must grow at least (3 + √5) / 2 = 2.618 times as long in each period of this one.',
    status: 'theorem',
    source: {
      cite: 'Boyland, Aref and Stremler, Topological fluid mechanics of stirring',
      url: 'https://doi.org/10.1017/S0022112099007107',
    },
    test: 'stretches a thread by at least (3 + sqrt 5) / 2 in every period, for a braid',
  },
  {
    text: 'With two rods alone nothing forces the thread to grow by a factor. It gets longer by the same length each time.',
    status: 'checked',
    test: 'stretches it evenly, not by a factor, with two rods alone',
  },
  {
    text: 'Thurston showed that every way to deform a surface into itself is made of three kinds: one that comes back to the start after some repetitions, one that leaves some curves in place, and one that stretches everything like this.',
    status: 'theorem',
    source: {
      cite: 'Thurston, On the geometry and dynamics of diffeomorphisms of surfaces',
      url: 'https://doi.org/10.1090/S0273-0979-1988-15685-6',
    },
  },
  {
    text: 'The colours are exact for a fluid that turns as shown: each point is followed back to where it began. Nothing is moved at the wall, and all areas are kept.',
    status: 'checked',
    test: 'keeps areas, and moves nothing at the wall of the bowl',
  },
];
