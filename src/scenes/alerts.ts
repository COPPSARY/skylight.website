import * as island from '../island/island';
import { here } from '../data/system';

/** In the app's own words for each system. */
const SAVING = { windows: 'On. Windows is saving battery', mac: 'On. Your Mac is saving battery', linux: 'On. Saving battery' };

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** `sky cargo test`, as an example. */
export async function build(stop: AbortSignal, passes = true) {
  for (let s = 0; s <= 3; s++) {
    if (stop.aborted) return;
    island.run('cargo test', 'skylight', s);
    await wait(700);
  }
  if (!stop.aborted) island.run('cargo test', 'skylight', 3, passes);
}

export const ALERTS: Record<string, () => void> = {
  charge: () => island.notify({ title: 'Charging', icon: 'bolt', hue: 'var(--green)', level: 64, slim: true }),
  low: () => island.notify({ title: 'Low battery', note: '12% left. Plug in soon', icon: 'bolt', hue: 'var(--red)', level: 12 }),
  buds: () => island.notify({ title: 'My earbuds', note: 'Connected', icon: 'earbuds', hue: 'var(--blue)', level: 80 }),
  message: () => island.notify({ title: 'Anna', note: 'Sent a message', icon: 'bell', hue: '#fff', photo: 'A' }),
  saver: () => island.notify({ title: 'Energy saver', note: SAVING[here()], icon: 'leaf', hue: '#ffd60a' }),
};

export function startAlerts(stop: AbortSignal) {
  document.addEventListener('click', (e) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-alert]')?.dataset.alert;
    if (id === 'build') void build(stop);
    else if (id) ALERTS[id]?.();
  }, { signal: stop });
  const power = document.querySelector<HTMLElement>('#power');
  if (power && 'getBattery' in navigator) power.hidden = false;
}
