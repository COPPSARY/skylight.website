/** The scenes on the home page. Each one asks the island to play a card. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import * as island from '../island/island';
import { lineAt } from '../island/songs';
import { preset } from '../island/themes';
import { startAsk } from './ask';
import { startAlerts } from './alerts';
import { startStars } from './stars';
import { startString } from './string';
import { startSwatches } from './swatches';

gsap.registerPlugin(ScrollTrigger, SplitText);
const { player } = island;
const find = <T extends Element>(q: string) => document.querySelector<T>(q)!;

function music(stop: AbortSignal) {
  const sung = find<HTMLElement>('.sung');
  let shown = '';
  const say = () => {
    const s = player.song;
    const text = s.lines[lineAt(s, player.position + 0.15)]?.text ?? s.title;
    if (text === shown) return;
    shown = text;
    sung.replaceChildren(...text.split(' ').map((w) => Object.assign(document.createElement('span'), { textContent: `${w} ` })));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from(sung.children, { yPercent: 60, opacity: 0, filter: 'blur(10px)', duration: 0.5, stagger: 0.07, ease: 'back.out(1.6)' });
    }
  };
  island.events.addEventListener('line', say, { signal: stop });
  const hear = find<HTMLButtonElement>('#hear');
  const label = () => { hear.textContent = player.playing && player.heard ? 'Pause' : 'Hear this one'; };
  player.addEventListener('change', label, { signal: stop });
  hear.onclick = () => (player.playing && player.heard ? player.pause() : player.play(true));
  find<HTMLButtonElement>('#lyrics').onclick = () => {
    island.open('music');
    island.sing(true);
  };
  label();
  say();
}

export function startStory(ends: AbortController) {
  const stop = ends.signal;
  // How tall each scene is, for the phones it does not fit on.
  const sizes = new ResizeObserver((all) => {
    for (const { target } of all) (target as HTMLElement).style.setProperty('--high', `${(target as HTMLElement).offsetHeight}px`);
  });
  for (const el of document.querySelectorAll('.stage')) sizes.observe(el);
  stop.addEventListener('abort', () => sizes.disconnect());
  // One thing after the other, so the page can answer in between.
  const media = gsap.matchMedia();
  const rest = [
    () => music(stop),
    () => startAlerts(stop),
    () => startSwatches(stop),
    () => startString(find('.string'), stop),
    () => perform(media, startAsk(find('#term'), stop), startStars(find('#stars'), stop)),
    () => decorate(media, stop),
  ];
  const next = () => {
    if (stop.aborted) return;
    rest.shift()?.();
    if (rest.length) setTimeout(next);
  };
  setTimeout(next);
  document.addEventListener('astro:before-swap', () => {
    media.revert();
    island.tryOn(null);
    ScrollTrigger.getAll().forEach((t) => t.kill());
    if (!player.heard) player.pause();
  }, { once: true });
}

function perform(media: gsap.MatchMedia, ask: { play(): void }, stars: (progress: number) => void) {
  // The island performs the scene in the middle of the screen.
  media.add('(min-width: 1px)', () => {
    for (const el of document.querySelectorAll<HTMLElement>('.scene')) {
      ScrollTrigger.create({
        trigger: el, start: 'top 45%', end: 'bottom 45%',
        onToggle: ({ isActive }) => {
          const card = ((matchMedia('(max-width: 860px)').matches && el.dataset.sceneSmall) || el.dataset.scene || null) as Parameters<typeof island.scene>[0];
          if (!isActive) {
            if (card) island.scene(null);
            if (el.id === 'look') island.tryOn(null);
            if (card === 'music' && !player.heard) player.pause();
            return;
          }
          island.scene(card);
          if (card === 'music' && !player.playing) player.play();
          if (el.id === 'ai') ask.play();
          if (el.id === 'look') island.tryOn(preset(1));
          if (el.id === 'pull') setTimeout(() => island.nudge(1), 700);
        },
      });
    }
    ScrollTrigger.create({ trigger: '.night', start: 'top bottom', end: 'bottom top', onUpdate: (t) => stars(t.progress), onRefresh: (t) => stars(t.progress) });
  });
}

function decorate(media: gsap.MatchMedia, stop: AbortSignal) {
  media.add('(prefers-reduced-motion: no-preference)', () => {
    void document.fonts.ready.then(() => {
      if (stop.aborted) return;
      for (const h of document.querySelectorAll<HTMLElement>('.stage h2, .last h2')) {
        // Each headline is taken apart only when it is about to be seen.
        ScrollTrigger.create({
          trigger: h.closest('section'), start: 'top 130%', once: true,
          onEnter: () => {
            const { words } = SplitText.create(h, { type: 'words', mask: 'words', wordsClass: 'word' });
            gsap.from(words, {
              yPercent: 130, rotate: 4, duration: 0.9, stagger: 0.07, ease: 'power4.out',
              scrollTrigger: { trigger: h.closest('section'), start: 'top 35%' },
            });
          },
        });
      }
    });
    gsap.to('.hero .name', { yPercent: -26, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.from('.chips button', { y: 90, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#alerts', start: 'top 40%' } });
    gsap.from('.swatches button', { y: 90, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#look', start: 'top 40%' } });
    gsap.from('#term', { y: 70, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '#ai', start: 'top 40%' } });
  });
}
