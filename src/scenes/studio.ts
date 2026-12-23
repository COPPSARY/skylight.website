import * as island from '../island/island';
import { hex, preset, unhex, type Theme } from '../island/themes';
import { startSwatches } from './swatches';

document.addEventListener('astro:page-load', () => {
  const form = document.querySelector<HTMLFormElement>('#studio');
  if (!form) return;
  const ends = new AbortController();
  document.addEventListener('astro:before-swap', () => ends.abort(), { once: true });
  const ranges = [...form.querySelectorAll<HTMLInputElement>('input[type=range]')];
  const tint = form.querySelector<HTMLInputElement>('[name=tint]')!;

  const show = () => {
    const { theme } = island.look();
    for (const r of ranges) {
      r.value = String(theme[r.name as 'blur']);
      const out = r.parentElement!.querySelector('output')!;
      out.textContent = r.value + out.dataset.unit;
      const needs = r.parentElement!.dataset.needs;
      // The picture has a tint too, but nothing behind it to blur.
      r.disabled = needs === 'glass' && (theme.back === 'solid' || (theme.back === 'picture' && r.name !== 'cover'));
    }
    if (document.activeElement !== tint) tint.value = hex(theme.tint);
  };
  form.addEventListener('input', (e) => {
    const { theme } = island.look();
    const on = e.target as HTMLInputElement;
    if (on.type === 'range') island.dress({ ...theme, [on.name]: Number(on.value) } as Theme);
    else if (on === tint) island.dress({ ...theme, tint: unhex(on.value) ?? theme.tint });
  });
  const file = document.querySelector<HTMLInputElement>('#file')!;
  document.querySelector<HTMLButtonElement>('#choose')!.onclick = () => file.click();
  document.querySelector<HTMLButtonElement>('#reset')!.onclick = () => island.dress(preset(0), 'island');
  file.onchange = () => {
    if (file.files?.[0]) island.paste(file.files[0]);
  };
  island.events.addEventListener('look', show, { signal: ends.signal });
  startSwatches(ends.signal);
  show();
  // Something to see the glass on.
  if (!island.player.playing) island.player.play();
  // Below the controls the island makes room for the text.
  const seen = new IntersectionObserver(([e]) => {
    island.scene(e.boundingClientRect.top > innerHeight * 0.5 ? 'music' : null);
  }, { rootMargin: '0px 0px -50% 0px' });
  setTimeout(() => { if (!ends.signal.aborted) seen.observe(document.querySelector('.camera')!); }, 500);
  ends.signal.addEventListener('abort', () => seen.disconnect());
});
