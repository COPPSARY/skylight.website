// Saves the app's GitHub releases for the changelog and the download page.
// If that fails on GitHub, nothing is published: the saved copy may be older than
// what the site shows now. On your own computer the saved copy stays in use.
import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

// The app's old name stays off the site.
const rename = (text) => text
  .replace(/Dynamic Islet is now called/g, 'The app is now called')
  .replace(/`dynamic-islet[^`]*\.zip`/gi, 'the zip')
  .replace(/dynamic[ -]islet/gi, 'Skylight');

/** The download page is about these files, so the newest release needs them all. */
const FILES = { windows: 'SkylightSetup.exe', mac: 'skylight-macos.dmg', linux: 'skylight-linux-x86_64.tar.gz' };
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'website-build' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

/** What the site says would not fit this release. Asking again does not help. */
class Unfit extends Error {}

async function save() {
  const answer = await fetch('https://api.github.com/repos/COPPSARY/skylight/releases?per_page=50', { headers, signal: AbortSignal.timeout(15000) });
  if (!answer.ok) throw new Error(`GitHub said ${answer.status}`);
  const list = (await answer.json())
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => {
      const files = {};
      for (const [system, name] of Object.entries(FILES)) {
        const a = r.assets.find((a) => a.name === name);
        if (a) files[system] = { name, size: a.size, sha256: a.digest?.replace('sha256:', '') ?? '' };
      }
      return {
        tag: r.tag_name, name: rename(r.name), date: r.published_at, url: r.html_url, body: rename(r.body.replace(/\r/g, '')), files,
        // True if GitHub's own machines put every file there, and no person did.
        built: r.assets.length > 0 && r.assets.every((a) => a.uploader?.login === 'github-actions[bot]'),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  const newest = list[0];
  if (!newest) throw new Error('GitHub listed no releases');
  const missing = Object.entries(FILES).filter(([system]) => !newest.files[system]).map(([, name]) => name);
  if (missing.length) throw new Unfit(`${newest.tag} has no ${missing.join(' and no ')}`);
  // The site links to these files of the source, which can move.
  const source = Object.values(JSON.parse(readFileSync(new URL('../src/data/source-files.json', import.meta.url), 'utf8')));
  const gone = (await Promise.all(source.map(async (file) => {
    const r = await fetch(`https://raw.githubusercontent.com/COPPSARY/skylight/${newest.tag}/${file}`, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    if (!r.ok && r.status !== 404) throw new Error(`GitHub said ${r.status} for ${file}`);
    return r.ok ? null : file;
  }))).filter(Boolean);
  if (gone.length) throw new Unfit(`${newest.tag} no longer has ${gone.join(' and ')}. Correct src/data/source-files.json`);
  writeFileSync(new URL('../src/data/releases.json', import.meta.url), JSON.stringify(list, null, 2) + '\n');
  console.log(`Saved ${list.length} releases, newest ${newest.tag}`);
}

// Now and then GitHub is unavailable for a moment, which should not stop the site.
// On your own computer the saved copy is there, so it does not wait as long.
const PAUSES = process.env.CI ? [3, 7, 15, 30, 60] : [3, 3];
for (let i = 0; ; i++) {
  try {
    await save();
    break;
  } catch (error) {
    if (i < PAUSES.length && !(error instanceof Unfit)) {
      console.log(`${error.message}. Trying again in ${PAUSES[i]} seconds`);
      await wait(PAUSES[i] * 1000);
      continue;
    }
    if (process.env.CI) {
      console.error(`::error::${error.message}`);
      process.exitCode = 1;
    } else console.warn(`Kept the saved releases: ${error.message}`);
    break;
  }
}
