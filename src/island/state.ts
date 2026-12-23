/** Decides what the island shows. Pure logic, after the app's state.rs:
 *  what the visitor does beats an alert, and an alert beats the page. */

export const CARDS = ['menu', 'music', 'ai', 'focus', 'memory'] as const;
export type Card = (typeof CARDS)[number];
/** Short ones the visitor cannot swipe to. */
export type Alert = 'status' | 'run';
export type View = Card | Alert | null;

export class State {
  /** Opened by the visitor. */
  user: Card | null = null;
  alert: Alert | null = null;
  /** What the part of the page in view performs. */
  scene: Card | null = null;

  get view(): View {
    return this.user ?? this.alert ?? this.scene;
  }

  /** Open because of the visitor or the page, so it can be swiped. */
  get card(): Card | null {
    return this.user ?? (this.alert ? null : this.scene);
  }

  open(card: Card = 'menu') {
    this.user = card;
    this.alert = null;
  }

  /** Closes what is seen. A closed scene stays closed until the next one. */
  close() {
    if (this.user) this.user = null;
    else if (this.alert) this.alert = null;
    else this.scene = null;
  }

  /** Puts everything away at once. */
  shut() {
    this.user = this.alert = this.scene = null;
  }

  /** True if the alert is seen. While the visitor uses the island it is not. */
  notify(alert: Alert) {
    if (this.user) return false;
    this.alert = alert;
    return true;
  }

  swipe(way: 1 | -1): Card | null {
    const now = this.card;
    if (!now) return null;
    const next = CARDS[CARDS.indexOf(now) + way];
    if (next) this.user = next;
    return next ?? null;
  }

  free(way: 1 | -1) {
    const now = this.card;
    return now !== null && CARDS[CARDS.indexOf(now) + way] !== undefined;
  }
}
