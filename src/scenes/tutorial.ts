/** Moves the drawings of the tutorials, as the app does, over and over. */
const running = new Map<Element, Animation[]>();
const seen = new Set<Element>();
let watch: IntersectionObserver | undefined;
let paused = false;

/** Only what is in view moves, as each drawing is painted anew every frame. */
function follow(screen: Element) {
  for (const a of running.get(screen) ?? []) {
    if (paused || !seen.has(screen)) a.pause();
    else a.play();
  }
}

function play(screen: SVGSVGElement) {
  const long = Number(screen.dataset.long);
  const path: [number, [number, number]][] = JSON.parse(screen.dataset.path!);
  const clicks: number[] = JSON.parse(screen.dataset.clicks!);
  const own: Animation[] = [];
  running.set(screen, own);
  const run = (on: Element | null, keys: Keyframe[]) => {
    if (on) own.push(on.animate(keys, { duration: long, iterations: Infinity }));
  };
  const at = (when: number) => Math.min(1, when / long);
  for (const part of screen.querySelectorAll<SVGGElement>('[data-from]')) {
    const from = Number(part.dataset.from);
    const to = Number(part.dataset.to);
    run(part, [[0, 0], [from, 0], [from + 120, 1], [to, 1], [to + 200, 0], [long, 0]].map(([when, opacity]) => ({ offset: at(when), opacity })));
  }
  if (!path.length) return;
  run(screen.querySelector('[data-hand]'), path.map(([when, [x, y]]) => ({ offset: at(when), transform: `translate(${x}px, ${y}px)` })));
  // A ring spreads when it clicks.
  const ring = [[0, 0, 0.35], ...clicks.flatMap((t) => [[t - 1, 0, 0.35], [t + 40, 1, 0.42], [t + 480, 0, 1], [t + 500, 0, 0.35]]), [long, 0, 0.35]];
  run(screen.querySelector('[data-ring]'), ring.map(([when, opacity, size]) => ({ offset: at(when), opacity, transform: `scale(${size})` })));
}

function label(button: HTMLButtonElement) {
  button.textContent = paused ? 'Play the drawings' : 'Pause the drawings';
}

export function startTutorial() {
  watch?.disconnect();
  running.forEach((own) => own.forEach((a) => a.cancel()));
  running.clear();
  seen.clear();
  const button = document.querySelector<HTMLButtonElement>('[data-pause]');
  // Calm visitors keep the still picture.
  if (!button || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  paused = false;
  watch = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) seen.add(e.target);
      else seen.delete(e.target);
      follow(e.target);
    }
  });
  for (const screen of document.querySelectorAll<SVGSVGElement>('svg.screen')) {
    play(screen);
    follow(screen);
    watch.observe(screen);
  }
  button.hidden = false;
  label(button);
  button.onclick = () => {
    paused = !paused;
    running.forEach((_, screen) => follow(screen));
    label(button);
  };
}
