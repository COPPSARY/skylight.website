import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { later, newThemes, reminder } from '../scripts/remind.mjs';
import { follow } from '../scripts/follow.mjs';
import { html } from '../src/data/markdown.ts';
import { highlights, LONGEST, short, shown } from '../src/data/notes.ts';

const releases = JSON.parse(readFileSync(new URL('../src/data/releases.json', import.meta.url), 'utf8'));

test('every release so far has something for the home page', () => {
  for (const r of releases) {
    const found = highlights(r.body);
    // One with only fixes shows those, and one without lists nothing at all.
    if (!found) continue;
    assert.ok(found.points.length >= 1 && found.points.length <= 4, r.tag);
    for (const p of found.points.map(shown)) assert.ok(p.length <= LONGEST && !p.includes('\n'), `${r.tag}: ${p}`);
  }
});

test('a sentence that is too long is shortened, and never stops the site', () => {
  const link = '[Skylight Control](https://github.com/COPPSARY/skylight-control)';
  assert.equal(short(`${link} is new.`), `${link} is new.`);
  // The address of a link is not shown, so it does not make a point longer.
  const fits = `${link} ${'word '.repeat(30).trim()}`;
  assert.equal(short(fits), fits);
  const long = short(`${link} shows **much**, ${'and more, '.repeat(30)}`);
  assert.ok(long.length <= LONGEST && long.endsWith('…'), long);
  assert.doesNotMatch(long, /\*|\[|https/);
  assert.ok(short('x'.repeat(500)).length <= LONGEST);
});

test('only the first sentence is used, and only of the first four points', () => {
  const body = '**New**\n- One thing. More about it.\n- Runs on **macOS** 13.5 too\n- Three\n  goes on. And on.\n- Four\n- Five\n\n**Fixed**\n- A bug';
  assert.deepEqual(highlights(body), { word: 'New', points: ['One thing.', 'Runs on **macOS** 13.5 too', 'Three goes on.', 'Four'] });
});

test('a release without news shows its changes or fixes, and one without lists shows nothing', () => {
  assert.deepEqual(highlights('**Fixed**\n- A bug'), { word: 'Fixed', points: ['A bug'] });
  assert.deepEqual(highlights('**Fixed**\n- A bug\n\n**Better**\n- Faster'), { word: 'Better', points: ['Faster'] });
  assert.deepEqual(highlights("## What's Changed\r\n* Add snow by @someone in https://github.com/a/b/pull/1\r\n"), { word: 'Changed', points: ['Add snow'] });
  assert.equal(highlights('**Install or update**\n- Open it'), null);
  assert.equal(highlights(''), null);
});

test('versions compare as numbers', () => {
  assert.ok(later('v0.10.0', 'v0.9.9') && later('v1.0.0', 'v0.9.9') && later('v0.8.2.1', 'v0.8.2'));
  assert.ok(!later('v0.8.2', 'v0.8.2') && !later('v0.8.1', 'v0.8.2'));
});

const theme = `pub const PRESETS: [Preset; 3] = [
    plain("Black", Back::Solid, [0, 0, 0], 100, 0, 100, 13, 0),
    Preset {
        name: "Snowy", back: Back::Solid, tint: [98, 10, 22],
    },
    plain(
        "Lava", Back::Solid, [1, 2, 3], 100, 0, 100, 13, 0),
];
const OTHER: X = X { name: "Not a theme" };`;

test('themes the site lacks are found', () => {
  assert.deepEqual(newThemes(theme), ['Snowy', 'Lava']);
  assert.deepEqual(newThemes('something else'), []);
});

test('a reminder lists what is new, pings nobody, and comes only when needed', () => {
  const release = { tag: 'v0.9.0', name: 'Skylight 0.9.0', url: 'https://example.com', body: '**New**\n- Snow, thanks to @someone\n\n**Fixed**\n- A bug\n\n**Install or update**\n- Open it' };
  const issue = reminder(release, 'v0.8.2', ['Snowy']);
  assert.match(issue!.title, /0\.9\.0/);
  assert.match(issue!.body, /- \[ \] Snow, thanks/);
  assert.match(issue!.body, /- \[ \] Snowy/);
  assert.doesNotMatch(issue!.body, /@someone|A bug|Open it/);
  assert.equal(reminder(release, 'v0.9.0', ['Snowy']), null);
  assert.equal(reminder({ ...release, body: '**Fixed**\n- A bug' }, 'v0.8.2', []), null);
});

test('a source file that moved is found by its name, unless two have it', () => {
  const saved = { web: 'src/web.rs', license: 'LICENSE', main: 'src/main.rs' };
  assert.deepEqual(follow(saved, ['src/net/web.rs', 'LICENSE', 'src/main.rs', 'other/main.rs']), {
    files: { web: 'src/net/web.rs', license: 'LICENSE', main: 'src/main.rs' }, gone: [], moved: ['src/web.rs to src/net/web.rs'],
  });
  assert.deepEqual(follow(saved, ['a/web.rs', 'b/web.rs', 'LICENSE']).gone, ['src/web.rs', 'src/main.rs']);
});

test('careless notes still make a page that works', () => {
  assert.equal(html('**New**\n\n##### Small').match(/<h3/g)?.length, 2);
  assert.match(html('<img src="a.png">'), /<img alt="" src/);
  assert.match(html('<img src="a.png" alt="A">'), /^<img src="a.png" alt="A">/);
  assert.match(html('|a|b|\n|-|-|\n|1|2|'), /<table tabindex="0">/);
});
