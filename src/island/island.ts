/** The island: the menu of this site, and the app itself in small.
 *  Follows the app's shape.rs and app.rs. There is one for the whole visit. */
import { svg, type IconName } from './icons';
import { player } from './player';
import { Pull, lean, type Bend } from './pull';
import { Spring, RELEASE } from './spring';
import { CARDS, State, type Card, type View } from './state';
import { cutOut, hex, kitOf, preset, tidy, type Theme } from './themes';
import { lineAt, SONGS } from './songs';

export type Style = 'island' | 'notch';
export interface Notice {
  title: string;
  note?: string;
  icon: IconName;
  hue: string;
  level?: number;
  /** Only stretches the pill, like the charger. */
  slim?: boolean;
  /** From a person: a letter for their photo, in place of the icon. */
  photo?: string;
}

/** Times from app.rs, in milliseconds. */
const OPEN = 110;
const CLOSE = 300;
const BRIEF = 3600;
const GAP = 8;
/** Height of .content, which every card has to fit in. */
const TALLEST = 480;

const $ = <T extends HTMLElement = HTMLElement>(q: string, from: ParentNode = root) => from.querySelector<T>(q)!;
let root: HTMLElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

const state = new State();
const at = {
  w: new Spring(204), h: new Spring(36.67), y: new Spring(-70), x: new Spring(0),
  wide: new Spring(0), tall: new Spring(0), enter: new Spring(0),
  getX: new Spring(0), getY: new Spring(0), backX: new Spring(0), backY: new Spring(0), backZoom: new Spring(0),
};
let blur = 0;
let frame = 0;
let last = 0;
let shown: View | undefined;
let theme: Theme = preset(0);
let style: Style = 'island';
let picture = '';
/** The visitor picked a look, so the page keeps its hands off. */
let chosen = false;
let before: Theme | null = null;
let hover = 0;
let alertTimer = 0;
let pull: Pull | null = null;
let press = { x: 0, y: 0, id: -1 };
let pulled = false;
let inside = false;

export const events = new EventTarget();
const tell = (name: string, detail?: unknown) => events.dispatchEvent(new CustomEvent(name, { detail }));

/* Shape */

const pillTall = () => (matchMedia('(pointer: coarse)').matches ? 42 : 36.67);
let wide = 0;
/** Kept, because asking the page for its width every frame is slow. */
const widest = () => (wide ||= Math.min(460, document.documentElement.clientWidth - 16));

function size(view: View): [number, number] {
  const w = widest();
  switch (view) {
    case null: return [204, pillTall()];
    case 'menu': return [w, $('[data-card=menu]').offsetHeight];
    case 'music': return [w, singing() ? tall() : 280];
    case 'ai': return [w, $(`[data-card=ai] .${$('[data-card=ai]').dataset.page}`).offsetHeight];
    case 'focus': return [w, 92];
    case 'memory': return [w, 146];
    case 'run': return [w, 84];
    case 'status': {
      const { classList } = $('[data-card=status]');
      if (classList.contains('person')) return [w, 84];
      return classList.contains('slim') ? [Math.min(300, w), 41] : [Math.min(360, w), 78];
    }
  }
}

/** Sends everything to where it belongs for what is shown now. */
function arrange() {
  const view = state.view;
  const [w, h] = size(view);
  at.w.to(w);
  at.h.to(h);
  at.y.to(style === 'notch' ? 0 : 8);
  const ball = pillTall();
  const ear = style === 'notch' ? 9 : 0;
  const open = view !== null && view !== 'status';
  const beside = document.documentElement.clientWidth >= w + 2 * (ball + GAP + ear) + 8;
  const away = open && view !== 'menu';
  const top = style === 'notch' ? 6 : 0;
  if (beside) {
    at.getX.to(w / 2 + GAP + ear);
    at.getY.to(top);
    at.backX.to(-w / 2 - GAP - ear - ball);
    at.backY.to(top);
  } else {
    at.getX.to(away ? GAP / 2 : -ball / 2);
    at.getY.to(h + GAP);
    at.backX.to(-GAP / 2 - ball);
    at.backY.to(h + GAP);
  }
  at.backZoom.to(away ? 1 : 0);
  const back = $('.bubble.back');
  back.style.pointerEvents = away ? '' : 'none';
  back.tabIndex = away ? 0 : -1;
  if (view !== shown) {
    const was = shown;
    shown = view;
    for (const card of root.querySelectorAll<HTMLElement>('.card')) {
      const on = card.dataset.card === view;
      card.classList.toggle('on', on);
      card.inert = !on;
    }
    const pill = $<HTMLButtonElement>('.pill');
    pill.classList.toggle('on', view === null);
    pill.inert = view !== null;
    pill.setAttribute('aria-expanded', String(view === 'menu'));
    root.dataset.view = view ?? '';
    if (was !== undefined) tell('view', view);
    if (view !== 'music' && singing()) sing(false);
    feed();
  }
  wake();
}

function wake() {
  if (!frame) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

function tick(ms: number) {
  frame = 0;
  const gap = last ? Math.min(0.05, (ms - last) / 1000) : 1 / 60;
  last = ms;
  let moving = false;
  for (const spring of Object.values(at)) {
    if (still.matches) spring.set(spring.target);
    spring.step(gap);
    moving ||= !spring.still;
  }
  if (!pull && blur > 0) blur = Math.max(0, blur - gap * 40);
  draw();
  if (moving || blur > 0) frame = requestAnimationFrame(tick);
}

function draw() {
  const w = Math.max(0, at.w.value + at.wide.value);
  const h = Math.max(0, at.h.value + at.tall.value);
  const round = Math.min(h / 2, theme.round);
  $('.body').style.transform = `translate(${at.x.value}px, ${at.y.value}px)`;
  const frame = $('.frame');
  frame.style.width = `${w}px`;
  frame.style.height = `${h}px`;
  frame.style.transform = `translateX(${-w / 2}px)`;
  frame.style.setProperty('--round', `${round}px`);
  const side = (widest() - w) / 2;
  const top = style === 'notch' ? 0 : round;
  const kit = kitOf(theme);
  if (kit && kit.corner !== 'round') {
    const [cut, slash] = [round * (2 - Math.SQRT2), kit.corner === 'slash'];
    const path = (at: [number, number][], x = 0) => at.map(([a, b]) => `${a + x}px ${b}px`).join(',');
    const outer = cutOut(w, h, cut, slash);
    $('.skin').style.clipPath = `polygon(${path(outer)})`;
    $('.edge').style.clipPath = `polygon(evenodd, ${path(outer)}, ${path(cutOut(w, h, cut, slash, kit.pen))})`;
    $('.content').style.clipPath = `polygon(${path(outer, side)})`;
  } else {
    $('.skin').style.clipPath = $('.edge').style.clipPath = '';
    $('.content').style.clipPath = `inset(0 ${side}px ${TALLEST - h}px round ${top}px ${top}px ${round}px ${round}px)`;
  }
  if (kit?.art) {
    const { wide, high, zoom } = kit.art;
    const scale = (Math.max(w / wide, h / high) * zoom) / 100;
    $('.tint').style.backgroundSize = `auto, ${wide * scale}px ${high * scale}px`;
  } else $('.tint').style.backgroundSize = '';
  const content = $('.layer');
  content.style.filter = blur > 0.1 ? `blur(${blur}px)` : '';
  content.style.transform = Math.abs(at.enter.value) > 0.1 ? `translateX(${at.enter.value}px)` : '';
  // What a pull adds in width pushes the circles too.
  const push = at.wide.value / 2;
  $('.get').style.transform = `translate(${at.getX.value + at.x.value + push}px, ${at.getY.value + at.y.value}px)`;
  const zoom = Math.max(0, at.backZoom.value);
  const back = $('.back');
  back.style.transform = `translate(${at.backX.value + at.x.value - push}px, ${at.backY.value + at.y.value}px) scale(${zoom})`;
  back.style.visibility = zoom < 0.05 ? 'hidden' : '';
}

/* Opening and closing */

/** Opens a card because the visitor asked for it. */
export function open(card: Card = 'menu') {
  clearTimeout(alertTimer);
  state.open(card);
  arrange();
}

export function close() {
  state.close();
  arrange();
}

/** The part of the page in view performs a card, or none with null. */
export function scene(card: Card | null) {
  if (state.scene === card) return;
  // Someone who points at the island keeps what is there.
  if (inside && state.scene && !state.user) state.user = state.scene;
  state.scene = card;
  arrange();
}

export function view() {
  return state.view;
}

function brief(ms: number) {
  clearTimeout(alertTimer);
  alertTimer = window.setTimeout(() => {
    state.alert = null;
    arrange();
  }, ms);
}

/** Shows a short alert. */
export function notify(n: Notice) {
  $('#say').textContent = [n.title, n.level === undefined ? '' : `${n.level}%`, n.note ?? ''].filter(Boolean).join('. ');
  if (!state.notify('status')) return;
  const card = $('[data-card=status]');
  card.classList.toggle('slim', !!n.slim);
  card.classList.toggle('person', !!n.photo);
  card.style.setProperty('--hue', n.hue);
  card.style.setProperty('--wide', `${n.photo ? widest() : Math.min(n.slim ? 300 : 360, widest())}px`);
  if (n.photo) $('.sign', card).textContent = n.photo;
  else $('.sign', card).innerHTML = svg(n.icon, n.slim ? 19 : 25);
  $('.say b', card).textContent = n.title;
  $('.say small', card).textContent = n.note ?? '';
  const level = $('.level', card);
  level.hidden = n.level === undefined;
  if (n.level !== undefined) {
    $('em', level).textContent = `${n.level}%`;
    level.style.setProperty('--charge', `${Math.max(12, n.level)}%`);
    level.style.setProperty('--cell', n.level <= 20 && !n.slim ? 'var(--red)' : 'var(--green)');
  }
  arrange();
  brief(BRIEF);
}

/** A build or test, as started with `sky`. Without `passed` it still runs. */
export function run(name: string, folder: string, seconds: number, passed?: boolean) {
  const card = $('[data-card=run]');
  const [icon, hue, word] = passed === undefined
    ? (['prompt', 'var(--blue)', 'Running'] as const)
    : passed ? (['check', 'var(--green)', 'Passed'] as const) : (['cross', 'var(--red)', 'Failed'] as const);
  if (!state.notify('run')) return;
  card.style.setProperty('--hue', hue);
  card.style.setProperty('--wide', `${widest()}px`);
  if (card.dataset.word !== word) {
    card.dataset.word = word;
    $('.sign', card).innerHTML = svg(icon, 25);
    $('#say').textContent = `${name}: ${word}`;
  }
  $('.say b', card).textContent = name;
  $('.say small', card).textContent = `${word} · ${folder}`;
  $('time', card).textContent = clock(seconds);
  arrange();
  brief(passed === undefined ? 5000 : BRIEF);
}

/** Pulls the island a little by itself, to show that it can be pulled. */
export function nudge(way: 1 | -1 = 1) {
  if (still.matches || pull) return;
  at.x.to(0, way * -900, RELEASE);
  at.wide.to(0, 700, RELEASE);
  wake();
}

/** Changes to the card beside this one. */
export function swipe(way: 1 | -1) {
  if (!state.swipe(way)) return nudge(way);
  if (!still.matches) {
    at.enter.set(way * 54);
    at.enter.to(0);
  }
  arrange();
}

/* AI card */

export type AiPage = 'usage' | 'ask' | 'done' | 'choice';
let finished = '';
/** `reply` is what a finished session says, if not the usual. */
export function ai(page: AiPage, reply?: string) {
  const text = $('.done p');
  finished ||= text.textContent!;
  if (page === 'done') text.textContent = reply ?? finished;
  $('[data-card=ai]').dataset.page = page;
  if (page === 'ask' && state.view === 'ai') $('#say').textContent = 'Claude Code wants to use Bash: npm run build. Allow or deny in the island.';
  arrange();
}

/* Look */

export function look() {
  return { theme, style };
}

export function dress(next: Theme, as: Style = style, save = true) {
  theme = tidy(next);
  style = as;
  const cover = theme.back === 'solid' ? 1 : theme.cover / 100;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  set('--fill', `rgb(${theme.tint.join(' ')} / ${cover})`);
  set('--behind', theme.back === 'glass' ? `blur(${theme.blur}px) saturate(${theme.vivid}%)` : 'none');
  set('--edge', String(theme.edge / 100));
  set('--edge-low', String((theme.edge / 100) * (theme.back === 'solid' ? 1 : 0.4)));
  set('--shine', String(theme.shine / 100));
  set('--picture', picture || 'linear-gradient(160deg, #3fa2ff, #8fd3ff 40%, #ffb786 75%, #b8483a)');
  const kit = kitOf(theme);
  root.dataset.back = theme.back;
  root.dataset.corner = kit?.corner ?? '';
  root.dataset.kit = kit?.id ?? '';
  set('--wire', kit ? kit.line.join(' ') : '255 255 255');
  set('--pen', `${kit?.pen ?? 1}px`);
  if (kit?.art) {
    set('--picture', `url("${import.meta.env.BASE_URL.replace(/\/$/, '')}/kits/${kit.id}.webp")`);
    set('--spot', `${kit.art.across}% ${kit.art.down}%`);
  } else set('--spot', 'center');
  root.dataset.style = style;
  if (save) {
    chosen = true;
    before = null;
    try {
      localStorage.setItem('look', JSON.stringify({ theme, style }));
    } catch { /* Private windows may not allow it. */ }
  }
  arrange();
  tell('look');
}

/** Wears a theme for one scene, unless the visitor has picked one. Null ends it. */
export function tryOn(next: Theme | null) {
  if (chosen) return;
  if (next) {
    before ??= theme;
    dress(next, style, false);
  } else if (before) {
    dress(before, style, false);
    before = null;
  }
}

/** The visitor's own picture. It stays in this tab and is not kept. */
export function paste(file: File) {
  if (picture) URL.revokeObjectURL(picture.slice(5, -2));
  picture = `url("${URL.createObjectURL(file)}")`;
  dress({ ...preset(9), round: theme.round });
}

/* Music card */

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const singing = () => $('[data-card=music]').classList.contains('singing');
const tall = () => Math.min(TALLEST, Math.max(300, innerHeight - 90));
let beat = 0;
let heard = 0;
let second = '';
/** The app measures the sound this often, too. */
const FRAME = 33;
let line = -2;
let song = '';
let seeking = false;
let browsing = 0;
let glide = 0;

/** Brings the line being sung to its place, a third down, as the app does. */
function follow(atOnce = false) {
  const sheet = $('.sheet');
  const target = sheet.children[Math.max(0, line)] as HTMLElement | undefined;
  cancelAnimationFrame(glide);
  if (!target) return;
  const high = sheet.clientHeight;
  const to = Math.max(0, Math.min(target.offsetTop + 7 - high * 0.3, sheet.scrollHeight - high));
  let from = sheet.scrollTop;
  // After a jump in the song: come in from nearby instead of racing past everything.
  if (Math.abs(to - from) > high) from = to - 90 * Math.sign(to - from);
  if (atOnce || still.matches) {
    sheet.scrollTop = to;
    return;
  }
  const start = performance.now();
  const step = (ms: number) => {
    const t = Math.min(1, Math.max(0, (ms - start) / 520));
    sheet.scrollTop = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    if (t < 1) glide = requestAnimationFrame(step);
  };
  glide = requestAnimationFrame(step);
}

/** Someone reads elsewhere. The song takes over again three seconds later. */
function browse() {
  cancelAnimationFrame(glide);
  clearTimeout(browsing);
  $('.sheet').classList.add('reading');
  browsing = window.setTimeout(settle, 3000);
}

function settle() {
  clearTimeout(browsing);
  browsing = 0;
  $('.sheet').classList.remove('reading');
  follow();
}

export function sing(on: boolean) {
  const card = $('[data-card=music]');
  card.style.setProperty('--tall', `${tall()}px`);
  card.classList.toggle('singing', on);
  $('.quote').setAttribute('aria-pressed', String(on));
  clearTimeout(browsing);
  browsing = 0;
  $('.sheet').classList.remove('reading');
  line = -2;
  arrange();
  feed();
}

/** Keeps the music moving while someone can see it. */
function feed() {
  if (!beat) beat = requestAnimationFrame(music);
}

function music(ms: number) {
  beat = 0;
  if (ms - heard < FRAME - 4 && song === player.song.title) return feed();
  heard = ms;
  const card = $('[data-card=music]');
  const now = player.position;
  const s = player.song;
  if (song !== s.title) {
    const first = !song;
    song = s.title;
    line = -2;
    ['--a', '--b', '--c'].forEach((n, i) => card.style.setProperty(n, s.colours[i]));
    root.style.setProperty('--song', s.colours[0]);
    $('.title', card).textContent = s.title;
    $('.artist', card).textContent = s.artist;
    $('.sheet').replaceChildren(...s.lines.map((l) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = l.text;
      b.dataset.at = String(l.at);
      return b;
    }));
    if (!first) for (const q of ['.song', '.cover']) again($(q, card), 'new');
  }
  const seen = state.view === 'music';
  if (seen) {
    if (!seeking) {
      const bar = $<HTMLInputElement>('.seek input');
      bar.value = String(now / s.length);
      bar.style.setProperty('--v', `${(now / s.length) * 100}%`);
    }
    // Writing the same text again would still cost a new layout.
    if (second !== s.title + clock(now)) {
      second = s.title + clock(now);
      $('.seek input').setAttribute('aria-valuetext', `${clock(now)} of ${clock(s.length)}`);
      $('.now', card).textContent = clock(now);
      $('.rest', card).textContent = `-${clock(s.length - now)}`;
    }
    const next = lineAt(s, now + 0.15);
    if (next !== line) {
      const fresh = line === -2;
      line = next;
      $('.line', card).textContent = s.lines[next]?.text ?? '• • •';
      $('.after', card).textContent = s.lines[next + 1]?.text ?? '';
      again($('.words'), 'new');
      [...$('.sheet').children].forEach((b, i) => {
        b.classList.toggle('now', i === next);
        (b as HTMLElement).style.setProperty('--far', String(next < 0 ? i : Math.abs(i - next)));
      });
      if (!browsing) follow(fresh);
      tell('line', { song: s, line: next });
    }
  }
  const levels = player.levels();
  for (const bars of root.querySelectorAll<HTMLElement>('.bars')) {
    [...bars.children].forEach((b, i) => (b as HTMLElement).style.setProperty('--v', String(0.12 + 0.88 * levels[i])));
  }
  if (player.playing && (seen || state.view === null)) feed();
}

function again(el: HTMLElement, name: string) {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}

function slot() {
  const on = focus.end ? '.left-time' : player.playing && player.heard ? '.bars' : '.scroll';
  for (const el of $('.slot').children) el.classList.toggle('on', el.matches(on));
}

function startMusic() {
  const card = $('[data-card=music]');
  player.addEventListener('change', () => {
    const loud = player.playing && player.heard;
    card.classList.toggle('playing', loud);
    $('[data-do=play]').setAttribute('aria-label', loud ? 'Pause' : 'Play with sound');
    const v = $<HTMLInputElement>('.loud input');
    v.value = String(player.volume);
    v.style.setProperty('--v', `${player.volume * 100}%`);
    slot();
    feed();
  });
  $('[data-do=play]').onclick = () => (player.playing && player.heard ? player.pause() : player.play(true));
  $('[data-do=back]').onclick = () => player.skip(-1);
  $('[data-do=next]').onclick = () => player.skip(1);
  $('.quote').onclick = () => sing(!singing());
  const seek = $<HTMLInputElement>('.seek input');
  seek.oninput = () => {
    seeking = true;
    seek.style.setProperty('--v', `${+seek.value * 100}%`);
  };
  seek.onchange = () => {
    seeking = false;
    player.seek(+seek.value * player.song.length);
  };
  $<HTMLInputElement>('.loud input').oninput = (e) => player.setVolume(+(e.target as HTMLInputElement).value);
  const sheet = $('.sheet');
  for (const what of ['wheel', 'touchmove']) sheet.addEventListener(what, browse, { passive: true });
  sheet.onclick = (e) => {
    const to = (e.target as HTMLElement).dataset.at;
    if (!to) return;
    player.seek(+to);
    settle();
  };
  player.setVolume(player.volume);
}

/* Focus timer */

const WORK = 25 * 60;
const REST = 5 * 60;
const focus = { left: WORK, end: 0, resting: false, timer: 0 };

function drawFocus() {
  const left = focus.end ? Math.max(0, Math.ceil((focus.end - Date.now()) / 1000)) : focus.left;
  const card = $('[data-card=focus]');
  card.classList.toggle('running', !!focus.end);
  card.style.setProperty('--hue', focus.resting ? 'var(--green)' : 'var(--orange)');
  $('.mode', card).textContent = focus.resting ? 'Break' : 'Focus';
  $('.clock', card).textContent = $('.left-time').textContent = clock(left);
  $('[data-do=run]').setAttribute('aria-label', focus.end ? 'Pause' : 'Start');
  $('[data-do=skip]').setAttribute('aria-label', focus.resting ? 'Skip to work' : 'Skip to the break');
  slot();
  if (focus.end && left === 0) {
    turn();
    notify({ title: focus.resting ? 'Time for a break' : 'Back to work', note: focus.resting ? '5 minutes' : '25 minutes', icon: 'timer', hue: focus.resting ? 'var(--green)' : 'var(--orange)' });
  }
}

function turn() {
  focus.resting = !focus.resting;
  focus.left = focus.resting ? REST : WORK;
  focus.end = Date.now() + focus.left * 1000;
  drawFocus();
}

function startFocus() {
  const card = $('[data-card=focus]');
  $('[data-do=run]', card).onclick = () => {
    if (focus.end) {
      focus.left = Math.max(1, Math.ceil((focus.end - Date.now()) / 1000));
      focus.end = 0;
    } else focus.end = Date.now() + focus.left * 1000;
    clearInterval(focus.timer);
    if (focus.end) focus.timer = window.setInterval(drawFocus, 500);
    drawFocus();
  };
  $('[data-do=skip]', card).onclick = () => {
    clearInterval(focus.timer);
    focus.timer = window.setInterval(drawFocus, 500);
    turn();
  };
  $('[data-do=stop]', card).onclick = () => {
    clearInterval(focus.timer);
    Object.assign(focus, { left: WORK, end: 0, resting: false });
    drawFocus();
  };
  drawFocus();
}

/* Hands */

function startPointer() {
  const body = $('.body');
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    inside = true;
    clearTimeout(hover);
    // A scene or an alert stays as it is; the menu is one click away.
    if (!state.view) hover = window.setTimeout(() => open('menu'), OPEN);
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    inside = false;
    clearTimeout(hover);
    if (!pull) at.x.to(0);
    wake();
    hover = window.setTimeout(() => {
      if (!inside && !pull && state.user && !root.matches(':has(:focus-visible)')) close();
    }, CLOSE);
  };
  for (const el of [body, $('.back'), $('.get')]) {
    el.addEventListener('pointerenter', el === $('.get') ? (e) => { if (state.user) enter(e); } : enter);
    el.addEventListener('pointerleave', leave);
  }

  body.addEventListener('pointerdown', (e) => {
    const on = e.target as HTMLElement;
    if (e.button !== 0 || on.closest('input, .sheet')) return;
    pull = new Pull();
    pulled = false;
    press = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  addEventListener('pointermove', (e) => {
    if (!pull) {
      if (inside && e.pointerType === 'mouse' && !still.matches) {
        const box = $('.frame').getBoundingClientRect();
        at.x.to(lean(((e.clientX - box.left) / box.width) * 2 - 1));
        wake();
      }
      return;
    }
    if (e.pointerId !== press.id) return;
    pull.drag(press.x - e.clientX, press.y - e.clientY, performance.now());
    if (pull.sideways === null) return;
    if (!pulled) {
      pulled = true;
      clearTimeout(hover);
      body.setPointerCapture(e.pointerId);
      tell('pull');
    }
    const way = pull.by.x > 0 ? 1 : -1;
    bend(pull.bend(at.h.target, pull.sideways ? state.free(way) : state.view !== null));
  });
  const drop = (e: PointerEvent) => {
    if (!pull || e.pointerId !== press.id) return;
    const step = e.type === 'pointercancel' ? null : pull.drop(performance.now());
    const speed = pull.back;
    pull = null;
    at.x.to(0, speed, RELEASE);
    at.wide.to(0);
    at.tall.to(0);
    if (pulled) {
      if (step === 'next') swipe(1);
      else if (step === 'previous') swipe(-1);
      else if (step === 'up') {
        state.shut();
        arrange();
      }
      if (step) tell('step', step);
    }
    wake();
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  // Letting go after a pull is not a click.
  root.addEventListener('click', (e) => {
    if (!pulled) return;
    pulled = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // Two fingers sideways on a touchpad.
  let run = 0;
  let ended = 0;
  body.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !state.card) return;
    e.preventDefault();
    const now = performance.now();
    if (now - ended < 450) return void (ended = Math.max(ended, now - 300));
    run = Math.sign(run) === Math.sign(e.deltaX) ? run + e.deltaX : e.deltaX;
    if (Math.abs(run) < 60) return;
    swipe(run > 0 ? 1 : -1);
    run = 0;
    ended = now;
  }, { passive: false });

  document.addEventListener('pointerdown', (e) => {
    if (state.user && !root.contains(e.target as Node)) close();
  });
}

function bend(b: Bend) {
  at.x.set(b.shift);
  at.wide.set(b.wide);
  at.tall.set(b.tall);
  blur = b.blur;
  wake();
}

function startKeys() {
  const pill = $<HTMLButtonElement>('.pill');
  const menu = (byKey: boolean) => {
    open('menu');
    if (byKey) $<HTMLAnchorElement>('#menu a').focus();
  };
  pill.onclick = (e) => menu(e.detail === 0);
  $('.back').onclick = (e) => {
    clearTimeout(hover);
    menu(e.detail === 0);
  };
  for (const b of root.querySelectorAll<HTMLElement>('[data-go]')) {
    b.onclick = (e) => {
      open(b.dataset.go as Card);
      if (e.detail === 0) $<HTMLElement>(`[data-card=${b.dataset.go}] button`)?.focus();
    };
  }
  addEventListener('keydown', (e) => {
    const typing = (e.target as HTMLElement).closest?.('input, textarea, select');
    if (e.key === 'Escape' && (e.target as HTMLElement).matches?.('.write input')) {
      // As in the app, this only stops the writing.
      (e.target as HTMLElement).blur();
    } else if (e.key === 'Escape' && state.view) {
      const had = root.contains(document.activeElement);
      state.shut();
      arrange();
      if (had) pill.focus();
    } else if (root.contains(document.activeElement) && !typing && state.card && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      swipe(e.key === 'ArrowRight' ? 1 : -1);
      const next = state.card;
      if (next) $<HTMLElement>(`[data-card=${next}] :is(a, button)`)?.focus();
    } else if (e.ctrlKey && e.altKey && !typing) {
      // The app's own shortcuts.
      if (e.code === 'KeyI') {
        if (state.view) close();
        else menu(true);
      } else if (e.code === 'KeyM') player.skip(1);
      else if (e.code === 'KeyP') {
        if (player.playing && player.heard) player.pause();
        else player.play(true);
      } else return;
      e.preventDefault();
    }
  });
  root.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (to && !root.contains(to) && state.user) close();
  });
  const field = $<HTMLInputElement>('.write input');
  // The page may scroll on, but the card stays while someone writes.
  field.onfocus = () => { if (state.card === 'ai') state.user = 'ai'; };
  $<HTMLFormElement>('.write').onsubmit = (e) => {
    e.preventDefault();
    const text = field.value.trim();
    if (!text) return field.focus();
    field.value = '';
    field.blur();
    if (state.scene === 'ai') state.user = null;
    tell('reply', text);
  };
  $('[data-answer=allow]').onclick = () => tell('answer', true);
  $('[data-answer=deny]').onclick = () => tell('answer', false);
  for (const b of document.querySelectorAll<HTMLElement>('#island [data-pick]')) {
    b.onclick = () => {
      state.user = null;
      notify({ title: 'Answer sent', note: b.textContent!, icon: 'check', hue: 'var(--green)' });
    };
  }
}

/* The site */

/** What the site tells the island: downloads, copied text, and this computer. */
function startSite() {
  document.addEventListener('click', (e) => {
    const on = (e.target as HTMLElement).closest<HTMLElement>('[data-download], [data-copy]');
    if (!on) return;
    if (on.matches('[data-download]')) {
      state.user = null;
      notify({ title: 'Downloading Skylight', note: `Next: ${on.dataset.download}`, icon: 'bolt', hue: 'var(--blue)' });
      return;
    }
    navigator.clipboard?.writeText(on.dataset.copy!).then(
      () => notify({ title: 'Copied', note: on.dataset.copy!.slice(0, 40), icon: 'check', hue: 'var(--green)' }),
      () => notify({ title: 'Could not copy', note: 'Select the text instead', icon: 'cross', hue: 'var(--red)' }),
    );
  });
  addEventListener('offline', () => notify({ title: 'You are offline', note: 'This page still works', icon: 'alert', hue: 'var(--orange)' }));
  addEventListener('online', () => notify({ title: 'Back online', note: 'Connected', icon: 'check', hue: 'var(--green)' }));

  // Chrome and Edge say when the laptop is plugged in, so this one is real.
  type Battery = EventTarget & { charging: boolean; level: number };
  const ask = (navigator as Navigator & { getBattery?: () => Promise<Battery> }).getBattery;
  ask?.call(navigator).then((b) => {
    b.addEventListener('chargingchange', () => {
      const level = Math.round(b.level * 100);
      notify(b.charging
        ? { title: level >= 100 ? 'Charged' : 'Charging', icon: 'bolt', hue: 'var(--green)', level, slim: true }
        : { title: 'On battery', icon: 'bolt', hue: '#d2d2d8', level, slim: true });
      tell('power', b.charging);
    });
  }).catch(() => {});

  const ring = $('.scroll .full');
  const scroll = () => {
    const far = document.documentElement.scrollHeight - innerHeight;
    ring.style.setProperty('--used', String(far > 0 ? Math.min(100, (scrollY / far) * 100) : 0));
  };
  addEventListener('scroll', scroll, { passive: true });
  addEventListener('resize', () => { wide = 0; scroll(); arrange(); });

  document.addEventListener('astro:page-load', () => {
    const here = location.pathname;
    let name = document.body.dataset.name ?? 'Skylight';
    for (const a of root.querySelectorAll<HTMLAnchorElement>('#menu a')) {
      if (a.pathname === here) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    if (name === 'Home') name = 'Skylight';
    $('.where').textContent = name;
    scroll();
  });
  // A new page starts with the island at rest, unless music is open.
  document.addEventListener('astro:before-swap', () => {
    const keep = state.user === 'music' || state.user === 'focus' ? state.user : null;
    state.shut();
    state.user = keep;
    inside = false;
    arrange();
  });
}

export function startIsland() {
  root = document.querySelector<HTMLElement>('#island')!;
  if (root.classList.contains('ready')) return;
  try {
    const saved = JSON.parse(localStorage.getItem('look') ?? 'null');
    if (saved) {
      chosen = true;
      theme = tidy(saved.theme);
      style = saved.style === 'notch' ? 'notch' : 'island';
    }
  } catch { /* Start with the usual look. */ }
  $('[data-card=ai]').dataset.page = 'usage';
  startPointer();
  startKeys();
  startMusic();
  startFocus();
  startSite();
  dress(theme, style, false);
  for (const name of ['w', 'h', 'getX', 'getY', 'backX', 'backY', 'backZoom'] as const) at[name].set(at[name].target);
  slot();
  root.classList.add('ready');
  wake();
}

export { CARDS, SONGS, hex, player };
