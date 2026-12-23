/** The sky at any time of day. Used by the server for the first paint and by
 *  the browser for the rest, so both always agree. */

type Rgb = [number, number, number];
export interface Sky {
  top: Rgb;
  mid: Rgb;
  low: Rgb;
  /** Lit side of the clouds. */
  cloud: Rgb;
  sun: Rgb;
  /** Position of the sun or moon: 0 to 1 from the left, and up from the bottom. */
  at: [number, number];
  /** Strength of clouds, stars, and the glow around the sun. */
  clouds: number;
  stars: number;
  glow: number;
}

export const TIMES = { morning: 0, noon: 0.25, dusk: 0.5, night: 0.75, sunrise: 1 } as const;
export type Time = keyof typeof TIMES;

const rgb = (hex: string): Rgb => {
  const n = parseInt(hex, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const key = (
  top: string, mid: string, low: string, cloud: string, sun: string,
  at: [number, number], clouds: number, stars: number, glow: number,
): Sky => ({ top: rgb(top), mid: rgb(mid), low: rgb(low), cloud: rgb(cloud), sun: rgb(sun), at, clouds, stars, glow });

// Every sky is either light enough for dark text or dark enough for white
// text all the way down, so words can stand anywhere on it.
const KEYS: Sky[] = [
  key('56b0ff', 'a3d6ff', 'eef3ee', 'ffffff', 'fff6dc', [0.8, 0.66], 0.85, 0, 0.6),
  key('3f9fff', '7ec5ff', 'cfeaff', 'ffffff', 'ffffff', [0.62, 1.02], 0.7, 0, 0.5),
  key('15163f', '4c2460', '8c322f', '84384f', 'ff9d5c', [0.78, -0.03], 0.75, 0.25, 0.26),
  key('02051a', '081133', '14245a', '1a2a5c', 'dfe8ff', [0.86, 0.8], 0.4, 1, 0.12),
  key('86bdf0', 'ffd8b5', 'ffb786', 'fff0e2', 'fff3d6', [0.5, 0.04], 0.75, 0, 0.75),
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function sky(time: number): Sky {
  const t = Math.max(0, Math.min(1, time)) * (KEYS.length - 1);
  const i = Math.min(KEYS.length - 2, Math.floor(t));
  const [a, b, f] = [KEYS[i], KEYS[i + 1], t - i];
  const out = {} as Record<string, unknown>;
  for (const name of Object.keys(a) as (keyof Sky)[]) {
    const [from, to] = [a[name], b[name]];
    out[name] = Array.isArray(from) ? from.map((v, k) => mix(v, (to as number[])[k], f)) : mix(from as number, to as number, f);
  }
  return out as unknown as Sky;
}

export function luminance(c: number[]) {
  const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Colour of text that reads best on this sky. */
export function ink(s: Sky): 'dark' | 'light' {
  return luminance(s.mid) > 0.2 ? 'dark' : 'light';
}

export const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

/** Plain gradient, for the first paint and for browsers without WebGL. */
export function gradient(s: Sky) {
  return `linear-gradient(${css(s.top)}, ${css(s.mid)} 55%, ${css(s.low)})`;
}
