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

/** The start of the most interesting part of the notes, or null if there is none. */
export function highlights(body: string, most = 4): Highlights | null {
  const all = sections(body);
  for (const [word, kind] of KINDS) {
    const points = all.filter((s) => kind.test(s.title)).flatMap((s) => s.points);
    if (points.length) return { word, points: points.slice(0, most).map(first) };
  }
  return null;
}
