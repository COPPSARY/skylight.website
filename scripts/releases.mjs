// Saves the app's GitHub releases for the changelog and the download page.
// If GitHub cannot be reached, the copy in the repository stays in use.
import { readFileSync, writeFileSync } from 'node:fs';

// The app's old name stays off the site.
const rename = (text) => text
  .replace(/Dynamic Islet is now called/g, 'The app is now called')
  .replace(/`dynamic-islet[^`]*\.zip`/gi, 'the zip')
  .replace(/dynamic[ -]isl(et|and)/gi, 'Skylight');

/** The download page is about these files, so the newest release needs them all. */
const FILES = { windows: 'SkylightSetup.exe', mac: 'skylight-macos.dmg', linux: 'skylight-linux-x86_64.tar.gz' };
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'website-build' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

/** What the site says would not fit this release. On GitHub this stops the publishing. */
function unfit(why) {
  if (process.env.CI) process.exitCode = 1;
  throw new Error(why);
}

try {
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
  const missing = Object.entries(FILES).filter(([system]) => !newest.files[system]).map(([, name]) => name);
  if (missing.length) unfit(`${newest.tag} has no ${missing.join(' and no ')}`);
  // The site links to these files of the source, which can move.
  const source = Object.values(JSON.parse(readFileSync(new URL('../src/data/source-files.json', import.meta.url), 'utf8')));
  const gone = (await Promise.all(source.map(async (file) => {
    const r = await fetch(`https://raw.githubusercontent.com/COPPSARY/skylight/${newest.tag}/${file}`, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    return r.status === 404 ? file : null;
  }))).filter(Boolean);
  if (gone.length) unfit(`${newest.tag} no longer has ${gone.join(' and ')}. Correct src/data/source-files.json`);
  writeFileSync(new URL('../src/data/releases.json', import.meta.url), JSON.stringify(list, null, 2) + '\n');
  console.log(`Saved ${list.length} releases, newest ${newest.tag}`);
} catch (error) {
  console.warn(`Kept the saved releases: ${error.message}`);
}
