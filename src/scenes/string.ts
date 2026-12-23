/** A string tied to the island: pulling one moves the other. */
import * as island from '../island/island';
import { give } from '../island/pull';

export function startString(svg: SVGSVGElement, stop: AbortSignal) {
  const path = svg.querySelector('path')!;
  let bend = 0;
  let speed = 0;
  let at = 0.5;
  let held = false;
  let frame = 0;
  let last = 0;
  let box = svg.getBoundingClientRect();

  const draw = () => {
    const [w, y] = [box.width, box.height / 2];
    const x = w * at;
    path.setAttribute('d', `M0 ${y} Q${x * 0.62} ${y + bend * 0.12} ${x} ${y + bend} T${w} ${y}`);
    if (Math.abs(bend) < 0.1) path.setAttribute('d', `M0 ${y} H${w}`);
    else path.setAttribute('d', `M0 ${y} C${x * 0.6} ${y} ${x * 0.86} ${y + bend} ${x} ${y + bend} S${x + (w - x) * 0.4} ${y} ${w} ${y}`);
  };
  const tick = (ms: number) => {
    frame = 0;
    const gap = Math.min(0.03, (ms - last) / 1000 || 0.016);
    last = ms;
    if (!held) {
      speed += (-bend * 900 - speed * 4) * gap;
      bend += speed * gap;
      if (Math.abs(bend) < 0.1 && Math.abs(speed) < 4) bend = speed = 0;
    }
    draw();
    if (bend || held) wake();
  };
  const wake = () => { frame ||= requestAnimationFrame(tick); };
  const measure = () => { box = svg.getBoundingClientRect(); draw(); };

  let from = 0;
  svg.addEventListener('pointerdown', (e) => {
    measure();
    held = true;
    from = e.clientY;
    at = Math.max(0.06, Math.min(0.94, (e.clientX - box.left) / box.width));
    svg.setPointerCapture(e.pointerId);
  }, { signal: stop });
  svg.addEventListener('pointermove', (e) => {
    if (held) {
      bend = give(e.clientY - from, 190);
      wake();
    } else if (e.pointerType === 'mouse' && !bend) {
      // Brushing over it is enough for a small sound of its own, so to say.
      const near = Math.abs(e.clientY - box.top - box.height / 2) < 10;
      if (near) {
        at = Math.max(0.06, Math.min(0.94, (e.clientX - box.left) / box.width));
        speed = Math.sign(e.movementY || 1) * 260;
        bend = 0.2;
        wake();
      }
    }
  }, { signal: stop });
  const drop = () => {
    if (!held) return;
    held = false;
    if (Math.abs(bend) > 20) island.nudge(at > 0.5 ? 1 : -1);
    wake();
  };
  for (const what of ['pointerup', 'pointercancel']) svg.addEventListener(what, drop, { signal: stop });
  island.events.addEventListener('step', () => { at = 0.5; speed = 900; bend = 1; wake(); }, { signal: stop });
  island.events.addEventListener('pull', () => { at = 0.5; speed = 300; bend = 1; wake(); }, { signal: stop });
  addEventListener('resize', measure, { signal: stop });
  addEventListener('scroll', () => { box = svg.getBoundingClientRect(); }, { signal: stop, passive: true });
  measure();
}
