import * as island from '../island/island';
import { dressKit, preset, which } from '../island/themes';

/** Theme buttons and the notch switch, on the home page and in the studio. */
export function startSwatches(stop: AbortSignal) {
  const notch = document.querySelector<HTMLButtonElement>('#notch');
  const show = () => {
    const { theme, style } = island.look();
    const now = which(theme);
    for (const b of document.querySelectorAll<HTMLElement>('[data-preset]')) b.setAttribute('aria-pressed', String(Number(b.dataset.preset) === now));
    for (const b of document.querySelectorAll<HTMLElement>('[data-kit]:not(.zone)')) b.setAttribute('aria-pressed', String(b.dataset.kit === theme.kit));
    if (notch) {
      notch.textContent = style === 'notch' ? 'Let it float' : 'Make it a notch';
      notch.setAttribute('aria-pressed', String(style === 'notch'));
    }
  };
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-preset]');
    if (b) island.dress(preset(Number(b.dataset.preset), island.look().theme.round));
    const kit = (e.target as HTMLElement).closest<HTMLElement>('button[data-kit]');
    if (kit) island.dress(dressKit(kit.dataset.kit!, island.look().theme.round));
  }, { signal: stop });
  if (notch) notch.onclick = () => island.dress(island.look().theme, island.look().style === 'notch' ? 'island' : 'notch');
  island.events.addEventListener('look', show, { signal: stop });
  show();
}
