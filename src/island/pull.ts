/** How the island gives when it is pulled. Numbers and rules from the app's pull.rs. */

/** How far a slow push has to go, for the blur. */
const SLOW = 80;
/** Letting go counts from here, or from any distance at this speed. */
const DROP = 56;
const FLICK = 520;

export type Step = 'next' | 'previous' | 'up' | null;
export interface Bend {
  shift: number;
  wide: number;
  tall: number;
  blur: number;
}

/** Follows closely at first, then less and less, and never passes `limit`. */
export function give(by: number, limit: number) {
  return Math.sign(by) * limit * (1 - 1 / ((Math.abs(by) * 0.55) / limit + 1));
}

/** Leans a little towards the pointer. `at` goes from -1 at the left end to 1. */
export function lean(at: number) {
  return give(Math.max(-1, Math.min(1, at)) * 6, 5);
}

/** Distances are positive for the next card, and for up. */
export class Pull {
  by = { x: 0, y: 0 };
  speed = { x: 0, y: 0 };
  sideways: boolean | null = null;
  private last: number | null = null;

  /** `x` and `y` count from where it was pressed. `now` is in milliseconds. */
  drag(x: number, y: number, now: number) {
    if (this.sideways === null) {
      if (Math.hypot(x, y) < 5) return;
      this.sideways = Math.abs(x) >= Math.abs(y);
    }
    const gap = Math.max(0.004, Math.min(0.1, this.last === null ? 0.016 : (now - this.last) / 1000));
    const to = this.sideways ? { x, y: 0 } : { x: 0, y };
    this.speed.x = this.speed.x * 0.5 + ((to.x - this.by.x) / gap) * 0.5;
    this.speed.y = this.speed.y * 0.5 + ((to.y - this.by.y) / gap) * 0.5;
    this.by = to;
    this.last = now;
  }

  /** Lets go. Says what the drag amounts to. */
  drop(now: number): Step {
    const still = this.last === null || now - this.last > 90;
    const speed = still ? { x: 0, y: 0 } : this.speed;
    const by = this.by;
    const done = (far: number, fast: number) => {
      const along = fast * Math.sign(far);
      return (Math.abs(far) >= DROP && along > -FLICK) || (Math.abs(far) > 12 && along >= FLICK);
    };
    if (done(by.x, speed.x)) return by.x > 0 ? 'next' : 'previous';
    return by.y > 0 && done(by.y, speed.y) ? 'up' : null;
  }

  /** Speed to the side, for the spring that brings the island back. */
  get back() {
    return Math.max(-900, Math.min(900, -this.speed.x * 0.3));
  }

  /** With nowhere to go it holds back more and stays clear. */
  bend(tall: number, free: boolean): Bend {
    const { x, y } = this.by;
    const shift = -give(x, free ? 46 : 18);
    const up = give(Math.max(0, y), tall * 0.45);
    const down = give(Math.max(0, -y), 16);
    const near = free ? Math.min(1, Math.max(Math.abs(x), y, 0) / SLOW) : 0;
    return {
      shift,
      wide: Math.abs(shift) * 0.3 - up * 0.08,
      tall: down - up - Math.abs(shift) * 0.06,
      blur: near * 8,
    };
  }
}
