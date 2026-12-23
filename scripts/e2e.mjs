// Uses the built site like a visitor would. First: npm run build && npm run preview
//   node scripts/e2e.mjs [base address]
import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4322/skylight.website';
const PAGES = ['/', '/features/', '/ai/', '/themes/', '/guide/', '/download/', '/privacy/', '/changelog/'];
const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const tests = [];
const test = (name, run, options = {}) => tests.push({ name, run, options });
const view = (t) => t.evaluate(() => document.querySelector('#island').dataset.view);
const until = (t, want) => t.waitForFunction((w) => document.querySelector('#island').dataset.view === w, want, { timeout: 5000 });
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
  assert.equal(await t.getAttribute('#menu a[aria-current]', 'href'), '/skylight.website/ai/');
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
    assert.equal(await t.locator('a[href$="SkylightSetup.exe"], a[href$=".zip"]').count(), p === '/download/' ? 1 : 0, p);
  }
  await t.goto(base + '/download/');
  await t.waitForSelector('#island.ready', { state: 'attached' });
  await t.route('https://github.com/**', (r) => r.fulfill({ headers: { 'content-disposition': 'attachment; filename=SkylightSetup.exe' }, body: 'x' }));
  const file = t.waitForEvent('download');
  await t.click('[data-download]');
  assert.equal((await file).suggestedFilename(), 'SkylightSetup.exe');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Downloading/);
});
test('the setup can be downloaded from GitHub', async (t) => {
  await t.goto(base + '/download/');
  const to = await t.getAttribute('[data-download]', 'href');
  const answer = await fetch(to, { method: 'HEAD' });
  assert.equal(answer.status, 200, `${to} is not there. Has this version been released?`);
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
  await t.click('[data-copy]');
  await until(t, 'status');
  assert.match(await t.textContent('[data-card=status]'), /Copied/);
  assert.match(await t.evaluate(() => navigator.clipboard.readText()), /Get-FileHash/);
}, { permissions: ['clipboard-read', 'clipboard-write'] });
test('everything is there without scripts', async (t) => {
  await t.goto(base + '/');
  assert.ok(await t.isVisible('#menu a:has-text("Download")'));
  assert.ok(await t.isVisible('h1'));
  await t.click('#menu a:has-text("Guide")');
  assert.ok(t.url().endsWith('/guide/'));
}, { javaScriptEnabled: false });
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
    assert.equal(d.h1, 1, p);
    assert.equal(new Set(d.ids).size, d.ids.length, `${p} repeats an id`);
    assert.ok(d.title.length <= 65 && d.description.length >= 100 && d.description.length <= 165, `${p}: title ${d.title.length}, description ${d.description.length}`);
    assert.equal(d.canonical, `https://coppsary.github.io/skylight.website${p}`);
    assert.ok(!titles.has(d.title));
    titles.add(d.title);
    links.add(d.image.replace('https://coppsary.github.io/skylight.website', base));
    d.links.forEach((l) => links.add(l));
  }
  for (const l of links) {
    if (!l.startsWith(base)) continue;
    const [address, id] = l.split('#');
    const r = await t.request.get(address);
    assert.equal(r.status(), 200, l);
    if (id) assert.ok((await r.text()).includes(`id="${id}"`), l);
  }
}, { viewport: { width: 320, height: 640 } });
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
  });
}

let failed = 0;
const jobs = [...tests];
async function work() {
  for (let job; (job = jobs.shift()); ) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...job.options });
    if (job.options.javaScriptEnabled !== false && !job.options.fresh) await context.addInitScript(() => sessionStorage.setItem('seen', '1'));
    const tab = await context.newPage();
    const errors = [];
    tab.on('pageerror', (e) => errors.push(e.message));
    tab.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    tab.setDefaultTimeout(8000);
    try {
      await job.run(tab);
      assert.deepEqual(errors, []);
      console.log('ok   ', job.name);
    } catch (e) {
      failed++;
      console.log('FAIL ', job.name, '\n      ', String(e.message).split('\n').slice(0, 14).join('\n       '), errors.join(' '));
      await tab.screenshot({ path: `.shots/fail-${failed}.png` }).catch(() => {});
    }
    await context.close();
  }
}
await Promise.all([1, 2, 3, 4, 5].map(work));
await browser.close();
console.log(`${tests.length - failed} of ${tests.length} passed`);
process.exitCode = failed ? 1 : 0;
