import { guess } from '../src/data/system.ts';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pull, give, lean } from '../src/island/pull.ts';
import { Spring } from '../src/island/spring.ts';
import { State } from '../src/island/state.ts';
import { KITS, PRESETS, cutOut, dressKit, hex, preset, tidy, unhex, which } from '../src/island/themes.ts';

test('a spring overshoots a little and then rests on its target', () => {
  const s = new Spring(0);
  s.to(100);
  let most = 0;
  for (let i = 0; i < 120; i++) {
    s.step(1 / 60);
    most = Math.max(most, s.value);
  }
  assert.ok(most > 101 && most < 110, String(most));
  assert.equal(s.value, 100);
  assert.ok(s.still);
});

test('a spring ends the same with slow and fast frames', () => {
  const [slow, fast] = [new Spring(0), new Spring(0)];
  slow.to(50, 300);
  fast.to(50, 300);
  slow.step(0.1);
  for (let i = 0; i < 100; i++) fast.step(0.001);
  assert.ok(Math.abs(slow.value - fast.value) < 0.01);
  assert.ok(Math.abs(slow.velocity - fast.velocity) < 0.1);
});

test('a new target keeps the speed', () => {
  const s = new Spring(0);
  s.to(100);
  s.step(0.05);
  const speed = s.velocity;
  s.to(0);
  assert.equal(s.velocity, speed);
});

test('it holds back more the further it goes', () => {
  assert.ok(give(10, 46) > 4 && give(10, 46) < 5.5);
  assert.ok(give(100, 46) - give(90, 46) < give(20, 46) - give(10, 46));
  assert.ok(give(100000, 46) < 46);
  assert.equal(give(-30, 46), -give(30, 46));
  assert.ok(Math.abs(lean(9)) < 5);
});

function pull(...moves: [number, number, number][]) {
  const p = new Pull();
  for (const [x, y, at] of moves) p.drag(x, y, at);
  return p;
}

test('a long slow drag and a short flick both switch', () => {
  assert.equal(pull([20, 0, 0], [40, 0, 200], [60, 0, 400]).drop(600), 'next');
  assert.equal(pull([-10, 0, 0], [-30, 0, 16]).drop(20), 'previous');
  assert.equal(pull([10, 0, 0], [20, 0, 200]).drop(400), null);
});

test('up closes and down does not', () => {
  assert.equal(pull([0, 30, 0], [0, 70, 300]).drop(500), 'up');
  assert.equal(pull([0, -30, 0], [0, -90, 300]).drop(500), null);
});

test('a tiny movement is a click', () => {
  const p = pull([2, 2, 0]);
  assert.equal(p.sideways, null);
  assert.equal(p.drop(10), null);
});

test('with nowhere to go it gives less and stays clear', () => {
  const p = pull([60, 0, 0]);
  assert.ok(Math.abs(p.bend(200, true).shift) > Math.abs(p.bend(200, false).shift));
  assert.equal(p.bend(200, false).blur, 0);
});

test('the visitor beats an alert, and an alert beats the page', () => {
  const s = new State();
  s.scene = 'music';
  assert.equal(s.view, 'music');
  assert.ok(s.notify('status'));
  assert.equal(s.view, 'status');
  s.open();
  assert.equal(s.view, 'menu');
  assert.equal(s.notify('status'), false);
  s.scene = 'ai';
  assert.equal(s.view, 'menu');
  s.close();
  assert.equal(s.view, 'ai');
  s.close();
  assert.equal(s.view, null);
});

test('swiping stops at both ends', () => {
  const s = new State();
  assert.equal(s.swipe(1), null);
  s.open();
  assert.equal(s.free(-1), false);
  assert.equal(s.swipe(-1), null);
  assert.equal(s.view, 'menu');
  for (const card of ['music', 'ai', 'focus', 'memory']) assert.equal(s.swipe(1), card);
  assert.equal(s.swipe(1), null);
});

test('presets know themselves and are in range', () => {
  PRESETS.forEach((_, i) => {
    const t = preset(i, 20);
    assert.equal(which(t), i);
    assert.deepEqual(tidy(t), t);
    t.edge += 1;
    assert.equal(which(t), -1);
  });
});

test('broken or bright themes are repaired', () => {
  assert.deepEqual(tidy({ ...preset(0), tint: [255, 255, 255] }).tint, [115, 115, 115]);
  assert.deepEqual(tidy(null), preset(0));
  assert.deepEqual(tidy({ back: 'lava' }), preset(0));
  assert.equal(tidy({ ...preset(1), blur: 900, cover: 0 }).blur, 60);
  assert.deepEqual(unhex(hex([54, 16, 12])), [54, 16, 12]);
  assert.equal(unhex('nothex'), null);
});

test('visitors get the download for their system', () => {
  assert.equal(guess('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows');
  assert.equal(guess('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'mac');
  assert.equal(guess('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5), 'windows', 'an iPad');
  assert.equal(guess('Mozilla/5.0 (X11; Ubuntu; Linux x86_64)'), 'linux');
  assert.equal(guess('Mozilla/5.0 (Linux; Android 16; Pixel 9)'), 'windows');
  assert.equal(guess(''), 'windows');
});

test('the old name of the app stays off the site', () => {
  const root = new URL('../src/', import.meta.url);
  const files = readdirSync(root, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  const found = files.filter((f) => /dynamic.?islet/i.test(readFileSync(join(f.parentPath, f.name), 'utf8')));
  assert.deepEqual(found.map((f) => f.name), []);
});

test('a special theme survives being saved, and an unknown one is dropped', () => {
  for (const k of KITS) {
    const t = dressKit(k.id, 30);
    assert.deepEqual(tidy(JSON.parse(JSON.stringify(t))), t);
    assert.equal(which(t), -1);
  }
  assert.equal(tidy({ ...preset(0), kit: 'nope' }).kit, undefined);
  assert.equal(preset(3).kit, undefined);
});

test('cut corners stay inside the island, and the outline is as wide everywhere', () => {
  const [outer, inner] = [cutOut(460, 250, 24, false), cutOut(460, 250, 24, false, 2)];
  assert.ok([...outer, ...inner].every(([x, y]) => x >= 0 && x <= 460 && y >= 0 && y <= 250));
  // Across the cut corner, too: the lines there are x + y = c.
  const gap = (inner[0][0] + inner[0][1] - outer[0][0] - outer[0][1]) / Math.SQRT2;
  assert.ok(Math.abs(gap - 2) < 0.01, String(gap));
});
