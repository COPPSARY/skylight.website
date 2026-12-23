/** A Claude Code session that waits for an answer, from the island or here. */
import * as island from '../island/island';
import { HEARD } from './show';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function startAsk(term: HTMLElement, stop: AbortSignal) {
  let round = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const add = (text: string, kind = '') => {
    const line = document.createElement('div');
    line.className = kind;
    line.textContent = text;
    term.append(line);
    term.scrollTop = term.scrollHeight;
    return line;
  };
  const buttons = (...all: [string, () => void][]) => {
    const line = add('');
    for (const [name, act] of all) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
      b.onclick = act;
      line.append(b);
    }
  };

  async function play() {
    const mine = ++round;
    const over = () => mine !== round || stop.aborted;
    term.replaceChildren();
    island.ai('usage');
    const first = add('', 'you');
    for (const letter of '> Fix the broken links, then build the site') {
      first.textContent += letter;
      if (!calm) await wait(22);
      if (over()) return;
    }
    await wait(500);
    if (over()) return;
    add('• Changed 3 files');
    await wait(600);
    if (over()) return;
    add('• Wants to run: npm run build', 'wants');
    buttons(['Allow', () => answer(true)], ['Deny', () => answer(false)]);
    waiting = true;
    island.ai('ask');
  }

  let waiting = false;
  async function answer(yes: boolean) {
    if (!waiting) return;
    waiting = false;
    const mine = round;
    const over = () => mine !== round || stop.aborted;
    term.lastElementChild?.remove();
    island.ai('usage');
    if (yes) {
      add('• Allowed. Building…', 'dim');
      await wait(1300);
      if (over()) return;
      add('✓ Build passed', 'good');
      add('• Done. All pages are ready.');
      island.ai('done');
    } else {
      add('• Denied. Nothing was run.', 'dim');
    }
    buttons(['Play again', play]);
  }

  /** What the visitor wrote on the island goes on here, as it does in a real one. */
  async function reply(text: string) {
    const mine = ++round;
    const over = () => mine !== round || stop.aborted;
    waiting = false;
    if (term.lastElementChild?.querySelector('button')) term.lastElementChild.remove();
    add(`> ${text}`, 'you');
    add('• Working…', 'dim');
    island.ai('usage');
    await wait(1500);
    if (over()) return;
    add('• Got it. This is only a demo, so nothing was changed.');
    island.ai('done', HEARD);
    buttons(['Play again', play]);
  }

  island.events.addEventListener('reply', (e) => reply((e as CustomEvent<string>).detail), { signal: stop });
  island.events.addEventListener('answer', (e) => answer((e as CustomEvent<boolean>).detail), { signal: stop });
  // Before it plays, and without the island, the terminal shows how it ends.
  add('> Fix the broken links, then build the site', 'you');
  add('• Changed 3 files');
  let played = false;
  return {
    play() {
      if (played) return;
      played = true;
      void play();
    },
  };
}
