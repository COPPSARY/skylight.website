/** Buttons that make the island show something: data-show="music". */
import * as island from '../island/island';
import type { Card } from '../island/state';
import { ALERTS, build } from './alerts';

/** What the example session says to any reply. */
export const HEARD = 'Got it. This is only a demo, so nothing was changed. In Skylight, your words go straight to the session.';

let running: AbortController | null = null;
document.addEventListener('click', (e) => {
  const what = (e.target as HTMLElement).closest<HTMLElement>('[data-show]')?.dataset.show;
  if (!what) return;
  running?.abort();
  running = new AbortController();
  island.close();
  if (what === 'lyrics' || what === 'music') {
    if (!island.player.playing) island.player.play();
    island.open('music');
    if (what === 'lyrics') island.sing(true);
  } else if (what === 'build' || what === 'fail') void build(running.signal, what === 'build');
  else if (ALERTS[what]) ALERTS[what]();
  else if (what === 'ask' || what === 'done' || what === 'choice' || what === 'ai') {
    island.ai(what === 'ai' ? 'usage' : what);
    island.open('ai');
  } else island.open(what as Card);
});
island.events.addEventListener('answer', (e) => {
  if (document.querySelector('.hero')) return;
  island.ai((e as CustomEvent<boolean>).detail ? 'done' : 'usage');
});
island.events.addEventListener('reply', () => {
  if (document.querySelector('.hero')) return;
  running?.abort();
  const { signal } = (running = new AbortController());
  island.ai('usage');
  setTimeout(() => { if (!signal.aborted) island.ai('done', HEARD); }, 1500);
});
document.addEventListener('astro:before-swap', () => running?.abort());
