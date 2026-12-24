/** What the island is made of. Presets and limits from the app's theme.rs. */

export type Back = 'solid' | 'glass' | 'picture';
export interface Theme {
  back: Back;
  tint: [number, number, number];
  /** How much of the colour covers the glass or the picture, in percent. */
  cover: number;
  blur: number;
  vivid: number;
  /** Outline and the light from above, in percent. */
  edge: number;
  shine: number;
  round: number;
  /** A special theme, with a look of its own. */
  kit?: KitId;
}

export const LIMITS = {
  blur: [0, 60],
  cover: [15, 100],
  vivid: [0, 200],
  round: [14, 42],
  edge: [0, 100],
  shine: [0, 100],
} as const;
/** Everything on the island is white, so no colour may be brighter than this. */
export const LIGHT = 0.45;

type Preset = [string, Back, [number, number, number], number, number, number, number, number];
export const PRESETS: Preset[] = [
  ['Black', 'solid', [0, 0, 0], 100, 0, 100, 13, 0],
  ['Glass', 'glass', [16, 17, 22], 42, 26, 150, 42, 30],
  ['Frosted', 'glass', [30, 34, 42], 64, 46, 125, 30, 18],
  ['Clear', 'glass', [0, 0, 0], 26, 7, 125, 58, 42],
  ['Graphite', 'solid', [30, 30, 33], 100, 0, 100, 16, 10],
  ['Midnight', 'solid', [10, 18, 48], 100, 0, 100, 20, 16],
  ['Plum', 'solid', [38, 14, 52], 100, 0, 100, 20, 16],
  ['Forest', 'solid', [9, 36, 26], 100, 0, 100, 20, 16],
  ['Ember', 'solid', [54, 16, 12], 100, 0, 100, 20, 16],
  ['Picture', 'picture', [0, 0, 0], 38, 0, 100, 24, 0],
];

export type KitId = 'edgerunners' | 'spider' | 'hunter' | 'christmas';
export interface Kit {
  id: KitId;
  name: string;
  tint: [number, number, number];
  cover: number;
  edge: number;
  shine: number;
  line: [number, number, number];
  /** Width of the outline. */
  pen: number;
  corner: 'cut' | 'slash' | 'round';
  /** Its picture: how wide and high it is, and which part of it shows. */
  art?: { wide: number; high: number; zoom: number; across: number; down: number };
}
export const KITS: Kit[] = [
  { id: 'edgerunners', name: 'Edgerunners', tint: [36, 13, 3], cover: 60, edge: 100, shine: 0, line: [252, 238, 10], pen: 2, corner: 'cut', art: { wide: 880, high: 1100, zoom: 125, across: 4, down: 35 } },
  { id: 'spider', name: 'Spider-Man', tint: [6, 3, 18], cover: 48, edge: 100, shine: 0, line: [255, 36, 60], pen: 2, corner: 'slash', art: { wide: 739, high: 415, zoom: 100, across: 50, down: 30 } },
  { id: 'hunter', name: 'Hunter x Hunter', tint: [4, 14, 5], cover: 54, edge: 100, shine: 0, line: [168, 255, 32], pen: 2, corner: 'cut', art: { wide: 1100, high: 619, zoom: 130, across: 0, down: 35 } },
  { id: 'christmas', name: 'Christmas', tint: [98, 10, 22], cover: 100, edge: 70, shine: 22, line: [255, 205, 110], pen: 1, corner: 'round' },
];
export const kitOf = (t: Theme) => KITS.find((k) => k.id === t.kit);
/** Takes over a special theme, but keeps the size of the corners. */
export function dressKit(id: string, round = 42): Theme {
  const k = KITS.find((k) => k.id === id) ?? KITS[0];
  return { back: k.art ? 'picture' : 'solid', tint: [...k.tint], cover: k.cover, blur: 0, vivid: 100, edge: k.edge, shine: k.shine, round, kit: k.id };
}

/** An island with its corners cut, as the points of a polygon. `inside` is how
 *  far within the outline it runs. */
export function cutOut(w: number, h: number, cut: number, slash: boolean, inside = 0) {
  const [a, b, c, d] = [inside, inside, w - inside, h - inside];
  const e = inside ? cut - inside * (2 - Math.SQRT2) : cut;
  const at: [number, number][] = slash
    ? [[a + e, b], [c, b], [c, d - e], [c - e, d], [a, d], [a, b + e]]
    : [[a + e, b], [c - e, b], [c, b + e], [c, d - e], [c - e, d], [a + e, d], [a, d - e], [a, b + e]];
  return [...at, at[0]];
}

/** Takes over a preset, but keeps the corners. */
export function preset(index: number, round = 42): Theme {
  const [, back, tint, cover, blur, vivid, edge, shine] = PRESETS[index] ?? PRESETS[0];
  return { back, tint: [...tint], cover, blur, vivid, edge, shine, round };
}

/** The preset this still is, if nothing was changed since. */
export function which(t: Theme) {
  if (t.kit) return -1;
  return PRESETS.findIndex(
    ([, back, tint, cover, blur, vivid, edge, shine]) =>
      back === t.back && tint.every((v, i) => v === t.tint[i]) && cover === t.cover &&
      blur === t.blur && vivid === t.vivid && edge === t.edge && shine === t.shine,
  );
}

export function hex(rgb: number[]) {
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function unhex(text: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(text.trim());
  if (!m) return null;
  const all = parseInt(m[1], 16);
  return [all >> 16, (all >> 8) & 255, all & 255];
}

/** Puts saved values back into range, and rejects what is no theme at all. */
export function tidy(raw: unknown): Theme {
  const t = { ...preset(0), ...(typeof raw === 'object' ? raw : null) } as Theme;
  if (!['solid', 'glass', 'picture'].includes(t.back)) return preset(0);
  if (!Array.isArray(t.tint) || t.tint.length !== 3) t.tint = [0, 0, 0];
  t.tint = t.tint.map((v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0)))) as Theme['tint'];
  if (!kitOf(t)) delete t.kit;
  const brightest = Math.max(...t.tint);
  if (brightest > 255 * (LIGHT + 0.01)) {
    t.tint = t.tint.map((v) => Math.round((v / brightest) * 255 * LIGHT)) as Theme['tint'];
  }
  for (const [name, [low, high]] of Object.entries(LIMITS) as [keyof typeof LIMITS, readonly [number, number]][]) {
    t[name] = Math.max(low, Math.min(high, Number(t[name]) || 0));
  }
  return t;
}
