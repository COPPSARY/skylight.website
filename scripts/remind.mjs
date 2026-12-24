// The features, themes and guide pages are written by hand. After a release that
// they do not describe yet, this opens one issue that says what to add.
//   node scripts/remind.mjs [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { sections } from '../src/data/notes.ts';
import { KITS, PRESETS } from '../src/island/themes.ts';

const parts = (tag) => tag.replace(/^v/, '').split('.').map(Number);
export function later(a, b) {
  const [x, y] = [parts(a), parts(b)];
  const i = x.findIndex((n, i) => n !== (y[i] ?? 0));
  return i >= 0 && x[i] > (y[i] ?? 0);
}

/** Names of the themes in the app's theme.rs that the site does not have. */
export function newThemes(source, known = [...PRESETS.map(([name]) => name), ...KITS.map((k) => k.name)]) {
  const list = /const PRESETS[^=]*=\s*\[([\s\S]*?)\n\];/.exec(source)?.[1] ?? '';
  const names = [...list.matchAll(/(?:plain\(\s*|\bname:\s*)"([^"]+)"/g)].map((m) => m[1]);
  return names.filter((n) => !known.includes(n));
}

/** The issue for a release, or null if the pages describe it already. */
export function reminder(release, covered, themes) {
  if (!later(release.tag, covered)) return null;
  // Fixes, steps to install and warnings belong to the changelog.
  const news = sections(release.body).filter((s) => !/^(fix|bug|install|update|good to know|download)/i.test(s.title));
  const points = news.flatMap((s) => s.points);
  if (!points.length && !themes.length) return null;
  const tick = (list) => list.map((p) => `- [ ] ${p}`).join('\n');
  const body = [
    `The changelog, the downloads and the home page already show [${release.name}](${release.url}). The pages below are written by hand.`,
    points.length && `**From the notes**\n\n${tick(points)}`,
    themes.length && `**Themes in the app that the site does not have**\n\n${tick(themes)}`,
    '**Where to look**\n\n- `src/data/features.ts`: features, and what differs between the systems\n- `src/island/themes.ts`: themes\n- `src/data/guide.ts` and `src/data/tutorials.ts`: guide and tutorials\n- `src/pages/download.astro` and `src/pages/privacy.astro`: what it needs, and what goes online',
    `When done, set the version in \`src/data/covered.json\` to \`${release.tag}\`, in the same pull request.`,
  ].filter(Boolean).join('\n\n');
  // Nobody should be notified because a note has an @ in it.
  return { title: `Describe Skylight ${release.tag.replace(/^v/, '')} on the pages written by hand`, body: body.replace(/@/g, '@\u200b') };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (file) => JSON.parse(readFileSync(new URL(`../src/data/${file}`, import.meta.url), 'utf8'));
  const newest = read('releases.json')[0];
  const answer = await fetch(`https://raw.githubusercontent.com/COPPSARY/skylight/${newest.tag}/crates/skylight/src/theme.rs`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!answer?.ok) console.warn('The themes of the app could not be read, so the issue leaves them out');
  const issue = reminder(newest, read('covered.json').version, answer?.ok ? newThemes(await answer.text()) : []);
  const gh = (args, input) => execFileSync('gh', args, { encoding: 'utf8', input });
  if (!issue) console.log(`The pages describe ${newest.tag}, or it has nothing for them`);
  else if (process.argv.includes('--dry-run')) console.log(`${issue.title}\n\n${issue.body}`);
  // Only its own issues count, open or closed, as anyone can use the same title.
  else if (JSON.parse(gh(['issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'title,author'])).some((i) => i.author.login === 'app/github-actions' && i.title === issue.title)) console.log('There is an issue for it');
  else console.log(gh(['issue', 'create', '--title', issue.title, '--body-file', '-'], issue.body));
}
