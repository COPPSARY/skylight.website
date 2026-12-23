// Saves the app's GitHub releases for the changelog and the version number.
// If GitHub cannot be reached, the copy in the repository stays in use.
import { writeFileSync } from 'node:fs';

// The app's old name stays off the site.
const rename = (text) => text
  .replace(/Dynamic Islet is now called/g, 'The app is now called')
  .replace(/`dynamic-islet[^`]*\.zip`/gi, 'the zip')
  .replace(/dynamic[ -]isl(et|and)/gi, 'Skylight');

const SETUP = 'SkylightSetup.exe';
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'website-build' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
try {
  const answer = await fetch('https://api.github.com/repos/COPPSARY/skylight/releases?per_page=50', { headers, signal: AbortSignal.timeout(15000) });
  if (!answer.ok) throw new Error(`GitHub said ${answer.status}`);
  const list = (await answer.json())
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => {
      const setup = r.assets.find((a) => a.name === SETUP);
      return {
        tag: r.tag_name, name: rename(r.name), date: r.published_at, url: r.html_url, body: rename(r.body.replace(/\r/g, '')),
        file: setup?.name ?? '', size: setup?.size ?? 0, sha256: setup?.digest?.replace('sha256:', '') ?? '',
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  // The site tells people to open the setup, so without it nothing it says fits.
  if (!list[0]?.file) {
    // On GitHub this stops the publishing.
    if (process.env.CI) process.exitCode = 1;
    throw new Error(`${list[0]?.tag} has no ${SETUP}. Release it first, then publish the site`);
  }
  writeFileSync(new URL('../src/data/releases.json', import.meta.url), JSON.stringify(list, null, 2) + '\n');
  console.log(`Saved ${list.length} releases, newest ${list[0].tag}`);
} catch (error) {
  console.warn(`Kept the saved releases: ${error.message}`);
}
