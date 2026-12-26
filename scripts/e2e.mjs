// Uses the built site like a visitor would. First: npm run build && npm run preview
//   node scripts/e2e.mjs [base address] [--quick]
// --quick is for a new release on code that was tested before: only what a
// release can change, and nothing that depends on time.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';
import config from '../astro.config.mjs';

const quick = process.argv.includes('--quick');
const base = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? `http://localhost:4322${config.base}`;
/** Where the published site is. */
const HOME = config.site + config.base;
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36';
const PAGES = ['/', '/features/', '/ai/', '/themes/', '/plugins/', '/guide/', '/download/', '/privacy/', '/terms/', '/refunds/', '/changelog/',
  '/guide/discord/', '/guide/telegram/', '/guide/windows-warning/', '/guide/mac-warning/', '/guide/linux-install/'];
const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const tests = [];
const test = (name, run, options = {}) => tests.push({ name, run, options });
const view = (t) => t.evaluate(() => document.querySelector('#island').dataset.view);
const until = (t, want) => t.waitForFunction((w) => document.querySelector('#island').dataset.view === w, want, { timeout: 5000 });
/** Something a release can change. */
const RELEASE = { release: true };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

test('hover opens the menu, leaving closes it', async (t) => {
  await t.goto(base + '/features/');
  await t.mouse.move(720, 26);
  await until(t, 'menu');
  await t.mouse.move(720, 700);
  await until(t, '');
});
test('a link changes the page, keeps the island, and moves the sky', async (t) => {
  await t.goto(base + '/');
  await t.evaluate(() => { document.querySelector('#island').mark = 7; });
  await t.mouse.move(720, 26);
  await until(t, 'menu');
  await t.click('#menu a:has-text("AI")');
  await t.waitForURL('**/ai/');
  await t.waitForTimeout(900);
  assert.equal(await t.evaluate(() => document.querySelector('#island').mark), 7);
  assert.equal(await t.evaluate(() => document.documentElement.dataset.ink), 'light');
  assert.equal(await t.textContent('.where'), 'AI');
  assert.equal(await t.getAttribute('#menu a[aria-current]', 'href'), `${config.base}/ai/`);
  assert.ok((await t.title()).startsWith('Claude Code'));
});
test('the keyboard opens, walks, swipes and closes', async (t) => {
  await t.goto(base + '/guide/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.focus('.pill');
  await t.keyboard.press('Enter');
  await until(t, 'menu');
  assert.equal(await t.evaluate(() => document.activeElement.textContent.includes('Home')), true);
  await t.keyboard.press('ArrowRight');
  await until(t, 'music');
  await t.keyboard.press('Escape');
  await until(t, '');
  assert.equal(await t.evaluate(() => document.activeElement.className.includes('pill')), true);
  await t.keyboard.press('Control+Alt+KeyI');
  await until(t, 'menu');
});
test('a drag swipes, a push up closes, and neither clicks a link', async (t) => {
  await t.goto(base + '/features/');
  await t.mouse.move(720, 26);
  await until(t, 'menu');
  await t.waitForTimeout(500);
  const drag = async (dx, dy) => {
    await t.mouse.move(700, 100);
    await t.mouse.down();
    await t.mouse.move(700 + dx / 2, 100 + dy / 2, { steps: 5 });
    await t.mouse.move(700 + dx, 100 + dy, { steps: 5 });
    await t.mouse.up();
  };
  await drag(-110, 0);
  await until(t, 'music');
  await t.waitForTimeout(400);
  await drag(110, 0);
  await until(t, 'menu');
  await t.waitForTimeout(400);
  await drag(0, -80);
  await until(t, '');
  assert.ok(t.url().endsWith('/features/'));
});
test('touch opens and closes the menu', async (t) => {
  await t.goto(base + '/download/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.tap('.pill');
  await until(t, 'menu');
  await t.touchscreen.tap(200, 700);
  await until(t, '');
  await t.tap('.pill');
  await until(t, 'menu');
  await t.tap('#menu a:has-text("Themes")');
  await t.waitForURL('**/themes/');
}, PHONE);
const go = (t, id) => t.evaluate((id) => {
  const b = document.querySelector(id);
  scrollTo(0, b.getBoundingClientRect().top + scrollY + (b.offsetHeight - innerHeight) / 2);
}, id);
test('scrolling makes the island perform, and Allow continues the terminal', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#music');
  await until(t, 'music');
  await go(t, '#ai');
  await until(t, 'ai');
  await t.waitForSelector('[data-card=ai][data-page=ask]', { state: 'attached' });
  await t.click('[data-answer=allow]');
  await t.waitForSelector('#term .good');
  await t.waitForSelector('[data-card=ai][data-page=done]', { state: 'attached' });
  // Pointing at the island keeps what it shows, so move away.
  await t.mouse.move(300, 850);
  await go(t, '#alerts');
  await until(t, '');
});
test('Deny runs nothing, and the terminal can answer too', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#ai');
  await t.waitForSelector('#term button:has-text("Deny")');
  await t.click('#term button:has-text("Deny")');
  assert.match(await t.textContent('#term'), /Nothing was run/);
  assert.equal(await t.locator('#term .good').count(), 0);
});
test('the menu stays in reach during a scene', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#music');
  await until(t, 'music');
  await t.waitForTimeout(500);
  await t.click('.bubble.back');
  await until(t, 'menu');
});
test('alerts show what they should', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#alerts');
  await t.waitForTimeout(900);
  await t.click('[data-alert=low]');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Low battery.*12%/);
  await t.click('[data-alert=build]');
  await t.waitForSelector('[data-card=run][data-word=Passed].on', { timeout: 6000 });
});
test('a theme is worn, kept after a reload, and repaired if broken', async (t) => {
  await t.goto(base + '/themes/');
  await t.click('[data-preset="1"]');
  await t.click('#notch');
  await t.locator('[name=blur]').fill('40');
  await t.reload();
  await t.waitForSelector('#island.ready', { state: 'attached' });
  const look = await t.evaluate(() => [document.querySelector('#island').dataset.back, document.querySelector('#island').dataset.style, getComputedStyle(document.querySelector('.skin')).backdropFilter]);
  assert.deepEqual(look, ['glass', 'notch', 'blur(40px) saturate(1.5)']);
  await t.evaluate(() => localStorage.setItem('look', '{"theme":{"tint":"x","blur":"?"},"style":3}'));
  await t.reload();
  await t.waitForSelector('#island.ready', { state: 'attached' });
});
test('the special themes are there once their version is out, and the island wears them', async (t) => {
  await t.goto(base + '/themes/');
  const newest = JSON.parse(readFileSync(new URL('../src/data/releases.json', import.meta.url), 'utf8'))[0].tag.slice(1);
  const out = !!process.env.NEXT || newest.localeCompare('0.8.3', 'en', { numeric: true }) >= 0;
  assert.equal(await t.locator('button[data-kit]').count(), out ? 4 : 0);
  const worn = () => t.evaluate(() => [document.querySelector('#island').dataset.kit, document.querySelector('.skin').style.clipPath.split(',').length]);
  if (out) {
    await t.waitForSelector('#island.ready', { state: 'attached' });
    for (const [id, points] of [['edgerunners', 9], ['spider', 7], ['hunter', 9], ['christmas', 1]]) {
      await t.click(`button[data-kit=${id}]`);
      await t.waitForFunction((i) => document.querySelector('#island').dataset.kit === i, id);
      await t.waitForTimeout(300);
      assert.deepEqual(await worn(), [id, points]);
      assert.equal(await t.locator('[data-kit][aria-pressed=true], [data-preset][aria-pressed=true]').count(), 1);
    }
    await t.click('button[data-kit=spider]');
    await t.reload();
    await t.waitForFunction(() => document.querySelector('#island').dataset.kit === 'spider');
    await t.click('[data-preset="0"]');
    // The shape follows with the next frame.
    await t.waitForTimeout(300);
    assert.deepEqual(await worn(), ['', 1]);
  }
});
test('the lyrics follow the song, and come back after reading ahead', async (t) => {
  await t.goto(base + '/');
  await t.waitForFunction(() => document.querySelector('#lyrics').onclick);
  await t.evaluate(() => document.querySelector('#lyrics').click());
  await t.waitForSelector('.singing');
  await t.locator('.sheet button').nth(4).click();
  await t.waitForSelector('.sheet button.now:nth-child(5)');
  await t.waitForTimeout(900);
  const top = () => t.evaluate(() => Math.round(document.querySelector('.sheet').scrollTop));
  const place = await top();
  assert.ok(place > 0);
  await t.mouse.wheel(0, -500);
  await t.waitForSelector('.sheet.reading');
  await t.waitForTimeout(300);
  assert.ok(await top() < place);
  await t.waitForSelector('.sheet:not(.reading)', { timeout: 5000 });
  await t.waitForTimeout(900);
  assert.equal(await top(), place);
});
for (const [width, height] of [[350, 700], [390, 844]]) test(`the scenes fit a phone of ${width} by ${height}`, async (t) => {
  await t.goto(base + '/');
  await t.waitForFunction(() => document.querySelector('#lyrics').onclick);
  for (const id of ['music', 'ai', 'alerts', 'look']) {
    await t.evaluate((i) => { const s = document.querySelector(`#${i}`); scrollTo(0, s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * 0.6); }, id);
    // Nothing on the island, on another part, or below the screen, once all has come to rest.
    await t.waitForFunction((i) => {
      const edge = (e) => e.getBoundingClientRect();
      const [show, title, tell] = [':scope > :not(h2, .tell)', 'h2', '.tell'].map((q) => document.querySelector(`#${i} .stage`).querySelector(q));
      const parts = show.children.length ? [...show.children] : [show];
      const island = Math.max(...[...document.querySelectorAll('#island .frame, #island .bubble')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => edge(e).bottom));
      return island <= Math.min(...parts.map((e) => edge(e).top)) + 1 && Math.max(...parts.map((e) => edge(e).bottom)) <= edge(title).top + 4 && edge(tell).bottom <= innerHeight + 1;
    }, id, { timeout: 5000 });
  }
}, { ...PHONE, viewport: { width, height } });
test('trying glass on in the evening does not count as a choice', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#look');
  await t.waitForFunction(() => document.querySelector('#island').dataset.back === 'glass');
  await go(t, '#music');
  await t.waitForFunction(() => document.querySelector('#island').dataset.back === 'solid');
  assert.equal(await t.evaluate(() => localStorage.getItem('look')), null);
});
test('music plays with sound after a click only', async (t) => {
  await t.goto(base + '/features/');
  await t.click('[data-show=music]');
  await until(t, 'music');
  assert.equal(await t.locator('[data-card=music].playing').count(), 0);
  await t.click('[data-do=play]');
  await t.waitForSelector('[data-card=music].playing');
  await t.waitForTimeout(1500);
  assert.notEqual(await t.textContent('.seek .now'), '0:00');
  const first = await t.textContent('[data-card=music] .title');
  await t.click('[data-do=next]');
  await t.waitForFunction((f) => document.querySelector('[data-card=music] .title').textContent !== f, first);
  await t.click('.quote');
  await t.waitForSelector('[data-card=music].singing');
  await t.waitForTimeout(500);
  await t.locator('.sheet button').nth(2).click();
  await t.waitForSelector('.sheet button.now:nth-child(3)');
});
test('the focus timer runs in the small island', async (t) => {
  await t.goto(base + '/features/');
  await t.click('[data-show=focus]');
  await until(t, 'focus');
  await t.waitForTimeout(400);
  await t.click('[data-card=focus] [data-do=run]');
  await t.waitForTimeout(1600);
  await t.mouse.move(720, 800);
  await t.mouse.click(720, 860);
  await until(t, '');
  assert.match(await t.textContent('.left-time'), /^24:5\d$/);
});
test('download buttons lead to the page, and only its own button takes the file', async (t) => {
  await t.goto(base + '/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.click('.hero .button');
  await t.waitForURL('**/download/');
  await t.goto(base + '/ai/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.click('.bubble.get');
  await t.waitForURL('**/download/');
  for (const p of PAGES) {
    await t.goto(base + p);
    assert.equal(await t.locator('a:is([href$=".exe"], [href$=".zip"], [href$=".dmg"], [href$=".gz"])').count(), p === '/download/' ? 3 : 0, p);
    assert.ok(p !== '/download/' || await t.locator('[data-download]:visible').count() === 1, 'one system at a time');
  }
  await t.goto(base + '/download/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.route('https://github.com/**', (r) => r.fulfill({ headers: { 'content-disposition': 'attachment; filename=SkylightSetup.exe' }, body: 'x' }));
  const file = t.waitForEvent('download');
  await t.click('[data-download]:visible');
  assert.equal((await file).suggestedFilename(), 'SkylightSetup.exe');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Downloading/);
}, RELEASE);
// A made-up release (scripts/odd.mjs) has no downloads.
if (!process.env.ODD) test('every download and every source file is on GitHub', async (t) => {
  await t.goto(base + '/download/');
  const all = await t.evaluate(() => [...document.querySelectorAll('[data-download], a[href*="/blob/"]')].map((a) => a.href));
  assert.ok(all.length >= 11);
  // GitHub may be busy for a moment. Only a file that is really missing counts.
  const status = async (to) => (await fetch(to, { method: 'HEAD', signal: AbortSignal.timeout(15000) }).catch(() => ({ status: 0 }))).status;
  await Promise.all(all.map(async (to) => {
    let got = await status(to);
    for (const pause of [2000, 5000, 10000, 20000]) {
      if (got === 200 || got === 404) break;
      await t.waitForTimeout(pause);
      got = await status(to);
    }
    assert.equal(got, 200, `${to} is not there`);
  }));
}, RELEASE);
const shows = (t) => t.evaluate(() => [document.querySelector('.pick :checked').value, [...document.querySelectorAll('[data-download]')].filter((a) => a.checkVisibility()).map((a) => a.href.split('/').pop()).join()]);
for (const [name, userAgent, want] of [
  ['Windows', WINDOWS, ['windows', 'SkylightSetup.exe']],
  ['a Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', ['mac', 'skylight-macos.dmg']],
  ['Linux', 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0', ['linux', 'skylight-linux-x86_64.tar.gz']],
]) {
  test(`${name} gets its own download, and the others are a click away`, async (t) => {
    await t.goto(base + '/download/');
    await t.waitForSelector('#island.ready', { state: 'attached' });
    assert.deepEqual(await shows(t), want);
    for (const other of ['linux', 'windows', 'mac']) {
      await t.click(`.pick label:has([value=${other}])`);
      assert.equal((await shows(t))[0], other);
      assert.equal(await t.locator('.steps:visible').count(), 1);
      assert.equal(await t.locator('#check .hash:visible').count(), 1);
    }
    await t.goto(base + '/');
    await t.waitForSelector('#island.ready', { state: 'attached' });
    await t.click('.last a[href$="#mac"]');
    await t.waitForURL('**/download/#mac');
    await t.waitForFunction(() => document.querySelector('.pick :checked')?.value === 'mac');
    await t.waitForTimeout(600);
    assert.equal(await t.evaluate(() => scrollY), 0, 'starts at the top');
  }, { userAgent });
}
test('a chat message shows who wrote', async (t) => {
  await t.goto(base + '/features/');
  await t.click('[data-show=message]');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status].person'), /Anna\s*Sent a message/);
  await t.click('[data-show=charge]');
  await t.waitForSelector('[data-card=status].slim:not(.person)', { state: 'attached' });
});
test('the Mac notch changes its layout', async (t) => {
  await t.goto(base + '/themes/');
  const wide = () => t.evaluate(() => document.querySelector('.hang').offsetWidth);
  await t.locator('#camera').scrollIntoViewIfNeeded();
  const first = await wide();
  for (const [layout, times] of [['short', 1.3], ['long', 1.8], ['both', 1.8]]) {
    await t.click(`fieldset label:has([value=${layout}])`);
    // Until it stands still, however slow the machine is.
    await t.waitForFunction(() => !document.querySelector('.camera').getAnimations({ subtree: true }).length);
    assert.ok(await wide() > first * times, layout);
    assert.deepEqual(await t.evaluate((q) => { const s = getComputedStyle(document.querySelector(q)); return [s.opacity, s.visibility]; }, `.part.${layout}`), ['1', 'visible'], layout);
  }
});
test('the first visit opens, and then nothing covers the page', async (t) => {
  await t.goto(base + '/');
  assert.equal(await t.locator('.panes.open').count(), 1);
  assert.equal(await t.evaluate(() => document.querySelector('.panes i').getAnimations().length), 1, 'the opening moves');
  await t.waitForTimeout(1600);
  const over = await t.evaluate(() => [...document.querySelectorAll('.panes i')].map((i) => i.getBoundingClientRect()).filter((r) => r.bottom > 0 && r.top < innerHeight).length);
  assert.equal(over, 0, 'panels still cover the page');
}, { fresh: true });
test('a question is answered with a click', async (t) => {
  await t.goto(base + '/ai/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.click('[data-show=choice]');
  await until(t, 'ai');
  await t.waitForTimeout(500);
  await t.click('[data-pick] >> nth=1');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Answer sent.*All of them/s);
});
test('a reply is written on the island and arrives', async (t) => {
  await t.goto(base + '/ai/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.click('#reply [data-show=done]');
  await until(t, 'ai');
  await t.waitForTimeout(500);
  await t.click('.write input');
  await t.keyboard.type('Now add ');
  await t.mouse.move(300, 850);
  await t.waitForTimeout(900);
  assert.equal(await t.evaluate(() => document.querySelector('#island').dataset.view), 'ai', 'stays open while writing');
  await t.keyboard.press('Escape');
  assert.equal(await t.inputValue('.write input'), 'Now add ', 'Esc keeps the text');
  await t.click('.write input');
  await t.keyboard.type('tests');
  await t.keyboard.press('Enter');
  await t.waitForSelector('[data-card=ai][data-page=usage]', { state: 'attached' });
  await t.waitForSelector('[data-card=ai][data-page=done]', { state: 'attached' });
  assert.match(await t.textContent('.done p'), /only a demo/);
  assert.equal(await t.inputValue('.write input'), '');
});
test('a reply goes on in the terminal', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(500);
  await go(t, '#ai');
  await t.waitForSelector('[data-card=ai][data-page=ask]', { state: 'attached' });
  await t.waitForTimeout(500);
  await t.click('[data-answer=allow]');
  await t.waitForSelector('[data-card=ai][data-page=done]', { state: 'attached' });
  await t.waitForTimeout(500);
  await t.fill('.write input', '<b>Thanks</b>');
  await t.click('.write button');
  await t.waitForFunction(() => /only a demo/.test(document.querySelector('#term').textContent));
  assert.match(await t.textContent('#term'), /> <b>Thanks<\/b>/);
});
test('copying says so', async (t) => {
  await t.goto(base + '/download/');
  await t.click('#check [data-copy]:visible');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Copied/);
  assert.match(await t.evaluate(() => navigator.clipboard.readText()), /Get-FileHash/);
}, { userAgent: WINDOWS, permissions: ['clipboard-read', 'clipboard-write'] });
test('a tutorial moves, can be paused, and hands over its values', async (t) => {
  await t.goto(base + '/guide/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.click('.lessons a[href$="/guide/discord/"]');
  await t.waitForURL('**/guide/discord/');
  const states = () => t.evaluate(() => [...new Set(document.getAnimations().filter((a) => a.effect.target.closest?.('.screen')).map((a) => a.playState))]);
  await t.waitForSelector('[data-pause]');
  await t.locator('.screen').first().scrollIntoViewIfNeeded();
  await t.waitForTimeout(300);
  // Only what is in view moves.
  assert.deepEqual((await states()).sort(), ['paused', 'running']);
  await t.click('[data-pause]');
  assert.deepEqual(await states(), ['paused']);
  await t.click('[data-copy="http://127.0.0.1"]');
  assert.equal(await t.evaluate(() => navigator.clipboard.readText()), 'http://127.0.0.1');
}, { permissions: ['clipboard-read', 'clipboard-write'] });
test('calm visitors see the drawings standing still', async (t) => {
  await t.goto(base + '/guide/discord/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  assert.equal(await t.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest?.('.screen')).length), 0);
  assert.equal(await t.isVisible('[data-pause]'), false);
}, { reducedMotion: 'reduce' });
test('everything is there without scripts', async (t) => {
  await t.goto(base + '/');
  assert.ok(await t.isVisible('#menu a:has-text("Download")'));
  assert.ok(await t.isVisible('h1'));
  await t.click('#menu a:has-text("Guide")');
  assert.ok(t.url().endsWith('/guide/'));
  await t.goto(base + '/download/');
  await t.click('.pick label:has([value=linux])');
  assert.ok(await t.isVisible('[data-download][href$=".tar.gz"]'), 'other systems can be picked');
}, { ...RELEASE, javaScriptEnabled: false });
test('calm visitors get a calm page', async (t) => {
  await t.goto(base + '/');
  await t.waitForTimeout(600);
  assert.equal(await t.evaluate(() => getComputedStyle(document.querySelector('.stage')).position), 'relative');
  assert.equal(await t.locator('.panes.open').count(), 0);
}, { reducedMotion: 'reduce' });
test('nothing is wider than a small phone, and every link and tag is right', async (t) => {
  const links = new Set();
  const titles = new Set();
  for (const p of PAGES) {
    await t.goto(base + p);
    await t.waitForSelector('#island.ready', { state: 'attached' });
    const d = await t.evaluate(() => ({
      wide: document.documentElement.scrollWidth, h1: document.querySelectorAll('h1').length, title: document.title,
      description: document.querySelector('meta[name=description]').content, canonical: document.querySelector('link[rel=canonical]').href,
      image: document.querySelector('meta[property="og:image"]').content,
      data: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].length,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.href), ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
    }));
    assert.ok(d.wide <= 320, `${p} is ${d.wide} wide`);
    if (p === '/download/') for (const s of ['windows', 'mac', 'linux']) {
      await t.click(`.pick label:has([value=${s}])`);
      const wide = await t.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(wide <= 320, `${p} for ${s} is ${wide} wide`);
    }
    assert.equal(d.h1, 1, p);
    assert.equal(new Set(d.ids).size, d.ids.length, `${p} repeats an id`);
    assert.ok(d.title.length <= 65 && d.description.length >= 100 && d.description.length <= 165, `${p}: title ${d.title.length}, description ${d.description.length}`);
    assert.equal(d.canonical, HOME + p);
    assert.ok(!titles.has(d.title));
    titles.add(d.title);
    links.add(d.image.replace(HOME, base));
    d.links.forEach((l) => links.add(l));
  }
  for (const l of links) {
    if (!l.startsWith(base)) continue;
    const [address, id] = l.split('#');
    const r = await t.request.get(address);
    assert.equal(r.status(), 200, l);
    if (id) assert.ok((await r.text()).includes(`id="${id}"`), l);
  }
}, { ...RELEASE, viewport: { width: 320, height: 640 } });
test('the badge of Product Hunt is there and leads to the launch', async (t) => {
  await t.goto(base + '/');
  const badge = t.locator('.hero .hunt');
  assert.ok(await badge.isVisible());
  assert.match(await badge.getAttribute('href'), /^https:\/\/www\.producthunt\.com\/products\/skylight-5\?/);
  assert.deepEqual(await badge.locator('img').evaluate((i) => [i.alt, i.offsetWidth, i.offsetHeight]), ['Skylight, #3 Product of the Day on Product Hunt', 250, 54]);
  // Every other page says it in words, which load nothing from there.
  await t.goto(base + '/download/');
  assert.match(await t.textContent('footer a[href^="https://www.producthunt.com/"]'), /^#3 Product of the Day/);
});
test('the home page, the changelog and the feed show the newest release', async (t) => {
  await t.goto(base + '/changelog/');
  const newest = await t.textContent('.release h2');
  const feed = await t.request.get(new URL(await t.getAttribute('link[type="application/rss+xml"]', 'href'), base).href);
  assert.equal(feed.status(), 200);
  const text = await feed.text();
  assert.ok(text.includes(`<link>${HOME}/changelog/#v${newest}</link>`), 'the feed links to it');
  assert.equal(text.split('<item>').length - 1, await t.locator('.release').count());
  assert.ok((await (await t.request.get(base + '/robots.txt')).text()).includes(`Sitemap: ${HOME}/sitemap-index.xml`));
  await t.goto(base + '/');
  // A release without lists in its notes has no such part.
  if (await t.locator('#new').count()) {
    assert.match(await t.textContent('#new h2'), new RegExp(`^(New|Changed|Better|Fixed) in ${newest.replaceAll('.', '\\.')}$`));
    assert.ok(await t.locator('#new li').count() >= 1);
  }
}, RELEASE);
for (const p of PAGES) {
  test(`${p} is accessible, open and closed`, async (t) => {
    await t.goto(base + p);
    await t.waitForTimeout(1300);
    // The contrast script measures colours, as the sky is a picture to axe.
    const scan = async () => (await new AxeBuilder({ page: t }).disableRules(['color-contrast']).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`);
    assert.deepEqual(await scan(), []);
    await t.keyboard.press('Control+Alt+KeyI');
    await t.waitForTimeout(400);
    assert.deepEqual(await scan(), []);
  }, { release: !!process.env.ODD });
}

let failed = 0;
const all = tests.filter((job) => !quick || job.options.release);
const jobs = [...all];
/** Those that failed while others ran beside them. */
const again = [];
async function attempt(job, last) {
  const { release, fresh, ...options } = job.options;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  if (job.options.javaScriptEnabled !== false && !fresh) await context.addInitScript(() => sessionStorage.setItem('seen', '1'));
  // The badge comes from another server, which must not decide if the site is published.
  await context.route('https://api.producthunt.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="250" height="54"/>' }));
  const tab = await context.newPage();
  const errors = [];
  tab.on('pageerror', (e) => errors.push(e.message));
  tab.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  tab.setDefaultTimeout(8000);
  try {
    await job.run(tab);
    assert.deepEqual(errors, []);
    console.log('ok   ', job.name);
    return true;
  } catch (e) {
    console.log(last ? 'FAIL ' : 'again', job.name, '\n      ', String(e.message).split('\n').slice(0, 14).join('\n       '), errors.join(' '));
    if (last) await tab.screenshot({ path: `.shots/fail-${++failed}.png` }).catch(() => {});
    return false;
  } finally {
    await context.close();
  }
}
async function work() {
  for (let job; (job = jobs.shift()); ) if (!(await attempt(job, false))) again.push(job);
}
await Promise.all([1, 2, 3, 4, 5].map(work));
// Much here depends on time, and a busy machine is slow. So what failed is tried
// again alone, and only what fails alone as well is really broken.
for (const job of again) (await attempt(job, false)) || (await attempt(job, true));
await browser.close();
console.log(`${all.length - failed} of ${all.length} passed${again.length ? `, ${again.length - failed} of them only when tried alone` : ''}`);
process.exitCode = failed ? 1 : 0;
