/** What a surface does when it is struck at a point, and how that sounds. */
import type { Tones } from './tones';

/** The share of a tone that fades in a unit of time, for the lowest and with each higher one. */
const fade = (value: number) => 0.045 + 0.0035 * Math.sqrt(value);

/** How strongly each tone answers a blow at a point: as strongly as it swings there. */
export const answers = ({ values, shapes }: Tones, point: number, only: number) =>
  values.map((value, n) =>
    // A soft hammer: high tones answer less. The even tone does not swing.
    n === 0 || (only && n !== only) ? 0 : only ? 1 : shapes[n][point] * Math.exp(-value / 60),
  );

/** The height of every point at a time after the blow. One tone alone goes on for good. */
export function swing(
  { values, shapes }: Tones,
  by: number[],
  time: number,
  only: number,
  out: Float64Array,
) {
  out.fill(0);
  by.forEach((share, n) => {
    if (!share) return;
    const pitch = Math.sqrt(values[n]);
    const now = share * Math.cos(pitch * time) * (only ? 1 : Math.exp(-fade(values[n]) * time));
    for (let i = 0; i < out.length; i++) out[i] += now * shapes[n][i];
  });
}

/** Hertz, for the pitch one. */
const HERTZ = 62;
const SECONDS = 3.2;

/** The sound at the point that was struck: every tone at its own pitch, the root of its value. */
export function sound(
  { values, shapes }: Tones,
  by: number[],
  point: number,
  rate: number,
): Float32Array {
  const wave = new Float32Array(Math.floor(SECONDS * rate));
  by.forEach((share, n) => {
    const loud = share * shapes[n][point];
    if (!loud) return;
    const pitch = Math.sqrt(values[n]);
    const turn = (2 * Math.PI * HERTZ * pitch) / rate;
    const keep = Math.exp(-(1.1 + 0.25 * pitch) / rate);
    let size = loud;
    for (let i = 0; i < wave.length; i++) {
      wave[i] += size * Math.sin(turn * i);
      size *= keep;
    }
  });
  let most = 1e-9;
  for (const x of wave) most = Math.max(most, Math.abs(x));
  return wave.map((x, i) => (0.32 * x * Math.min(1, (wave.length - i) / 2000)) / most);
}

let ears: AudioContext | undefined;
/** To be called only when the visitor has done something: until then a browser stays silent. */
export function play(make: (rate: number) => Float32Array): void {
  ears ??= new AudioContext();
  void ears.resume();
  const wave = make(ears.sampleRate);
  const buffer = ears.createBuffer(1, wave.length, ears.sampleRate);
  buffer.getChannelData(0).set(wave);
  const source = ears.createBufferSource();
  source.buffer = buffer;
  source.connect(ears.destination);
  source.start();
}
