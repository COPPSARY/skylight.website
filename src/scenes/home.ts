/** The home page: the sky follows the scroll at once, and the scenes come
 *  after the page has loaded, as they need the larger scripts. */
import { goTo } from '../sky/sky';

/** The time of day follows the scroll: steady inside a part, quick between two. */
function day(stop: AbortSignal) {
  const parts = [...document.querySelectorAll<HTMLElement>('main > [data-time]')];
  const move = () => {
    const middle = innerHeight / 2;
    let time = Number(parts[0].dataset.time);
    for (let i = 1; i < parts.length; i++) {
      const edge = parts[i].getBoundingClientRect().top;
      const part = Math.max(0, Math.min(1, (middle - edge) / (innerHeight * 0.5) + 0.5));
      time += (Number(parts[i].dataset.time) - time) * part * part * (3 - 2 * part);
    }
    goTo(time);
  };
  addEventListener('scroll', move, { passive: true, signal: stop });
  addEventListener('resize', move, { signal: stop });
  move();
}

document.addEventListener('astro:page-load', () => {
  if (!document.querySelector('.hero')) return;
  const ends = new AbortController();
  document.addEventListener('astro:before-swap', () => ends.abort(), { once: true });
  day(ends.signal);
  let begun = false;
  const begin = async () => {
    if (begun) return;
    begun = true;
    const { startStory } = await import('./story');
    if (!ends.signal.aborted) startStory(ends);
  };
  // Someone who scrolls right away does not have to wait.
  addEventListener('scroll', begin, { once: true, passive: true, signal: ends.signal });
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 1500 });
  else setTimeout(begin, 400);
});
