/** 8,192 dots, one for each megabyte of a computer with 8 GB, and 15 that are Skylight. At rest it
 *  needs about 5, so the others go out at the end. */
const ALL = 8192;
const OURS = 15;
const REST = new Set([1, 5, 7, 10, 13]);

/** Corners of the logo's two panes, on its own 24 x 24 grid. */
const LOGO: [number, number][] = [
  [21.5, 2.5], [21.5, 6.4], [20, 9.7], [17, 10.9], [2.5, 10.9], [4.6, 5.2], [11.5, 2.5],
  [2.5, 21.5], [2.5, 17.6], [4, 14.3], [7, 13.1], [21.5, 13.1], [20.6, 17.2], [17.6, 20.4], [12.5, 21.5],
];
const LINES = [[0, 1, 2, 3, 4, 5, 6, 0], [7, 8, 9, 10, 11, 12, 13, 14, 7]];

export function startStars(canvas: HTMLCanvasElement, stop: AbortSignal) {
  const c = canvas.getContext('2d')!;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dots = Array.from({ length: ALL }, () => [random(), random(), 0.35 + random() * 0.65]);
  let progress = 0;
  let frame = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const draw = () => {
    frame = 0;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    const zoom = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * zoom)) {
      canvas.width = Math.round(w * zoom);
      canvas.height = Math.round(h * zoom);
    }
    c.setTransform(zoom, 0, 0, zoom, 0, 0);
    c.clearRect(0, 0, w, h);
    const p = calm.matches ? 0.7 : progress;
    const come = Math.max(0, Math.min(1, (p - 0.12) / 0.2));
    const join = Math.max(0, Math.min(1, (p - 0.34) / 0.17));
    const ease = join * join * (3 - 2 * join);
    const rest = calm.matches ? 0 : Math.max(0, Math.min(1, (p - 0.57) / 0.06));
    const dot = w < 700 ? 1.1 : 1.5;
    // The dots end above the words, so both can be read.
    const deep = h * (w < 860 ? 0.5 : 0.62);
    const turn = (p - 0.5) * 60;
    for (let i = OURS; i < ALL; i++) {
      const [x, y, light] = dots[i];
      if (i / ALL > come) break;
      c.globalAlpha = light * (0.75 - ease * 0.4) * (1 - Math.max(0, y - 0.8) * 4.5);
      c.fillStyle = '#c9d6ff';
      c.fillRect(((x * w + turn * light) % w + w) % w, y * deep, dot, dot);
    }
    const size = Math.min(w * 0.5, deep * 0.56);
    const spot = (i: number): [number, number] => {
      const [x, y] = dots[i];
      const to = [w / 2 + (LOGO[i][0] / 24 - 0.5) * size, deep * 0.56 + (LOGO[i][1] / 24 - 0.5) * size];
      return [x * w + (to[0] - x * w) * ease, y * deep + (to[1] - y * deep) * ease];
    };
    c.strokeStyle = '#8fd3ff';
    c.lineWidth = 1.2;
    c.globalAlpha = Math.max(0, (join - 0.6) / 0.4) * 0.7 * come * (1 - rest * 0.8);
    for (const line of LINES) {
      c.beginPath();
      for (const i of line) c.lineTo(...spot(i));
      c.stroke();
    }
    for (let i = 0; i < OURS; i++) {
      const [x, y] = spot(i);
      const r = dot * (1.2 + ease * 1.6);
      const lit = come * (REST.has(i) ? 1 : 1 - rest * 0.82);
      c.fillStyle = '#8fd3ff';
      c.globalAlpha = 0.22 * lit;
      c.beginPath();
      c.arc(x, y, r * 3.4, 0, 7);
      c.fill();
      c.fillStyle = '#fff';
      c.globalAlpha = lit;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  };
  const wake = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('resize', wake, { signal: stop });
  return (to: number) => {
    const seen = to > 0 && to < 1;
    if (!seen && to === progress) return;
    progress = to;
    if (seen) wake();
  };
}
