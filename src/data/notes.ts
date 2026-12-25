/** Reads the notes of a release. Has no packages, as scripts use it too. */

export interface Highlights { word: string; points: string[] }

/** What a heading in the notes is about, with the word the site uses for it. */
const KINDS: [string, RegExp][] = [
  ['New', /^(what('|’)?s |what is )?new\b/i],
  ['Changed', /^(what('|’)?s |what )?changed\b/i],
  ['Better', /^(better|improved|improvements)\b/i],
  ['Fixed', /^(fixed|fixes|bug ?fixes)\b/i],
];

/** Headings are written as **New** or as ## New. */
const heading = (line: string) => /^(?:\*\*(.+)\*\*|#{1,6}\s+(.+?))\s*$/.exec(line)?.slice(1).find(Boolean);

/** The points under each heading, in full. */
export function sections(body: string) {
  const out: { title: string; points: string[] }[] = [];
  for (const line of body.replace(/\r/g, '').split('\n')) {
    const title = heading(line);
    if (title) out.push({ title, points: [] });
    const last = out.at(-1);
    if (!last || title) continue;
    const point = /^[-*]\s+(.+)$/.exec(line)?.[1];
    // GitHub's own notes end with who made a change, and where.
    if (point) last.points.push(point.replace(/ by @\S+ in https:\S+$/, '').trim());
    else if (/^\s+\S/.test(line) && last.points.length) last.points[last.points.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

const first = (text: string) => text.split(/(?<=[.!?])\s+(?=[\p{Lu}\d"`*])/u)[0];

/** Longest point on the home page, as it is read. */
export const LONGEST = 179;
/** Without the address of a link, which is not shown. */
export const shown = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/** Shortens a sentence that is too long for the home page. Whoever writes the
 *  notes of a release does not know this page, and it has to work anyway. */
export function short(text: string) {
  if (shown(text).length <= LONGEST) return text;
  // Half a link or half a bold word would show its signs, so both go.
  const plain = shown(text).replace(/\*\*|`/g, '');
  if (plain.length <= LONGEST) return plain;
  const cut = plain.slice(0, LONGEST - 1);
  return `${cut.slice(0, cut.includes(' ') ? cut.lastIndexOf(' ') : undefined).replace(/[\s,;:.]+$/, '')}…`;
}

/** The start of the most interesting part of the notes, or null if there is none. */
export function highlights(body: string, most = 4): Highlights | null {
  const all = sections(body);
  for (const [word, kind] of KINDS) {
    const points = all.filter((s) => kind.test(s.title)).flatMap((s) => s.points);
    if (points.length) return { word, points: points.slice(0, most).map(first).map(short) };
  }
  return null;
}
