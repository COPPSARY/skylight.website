/** Plays the songs. Without sound it still runs, so the page can show it
 *  before the visitor has asked to hear anything. */
import { SONGS, type Song } from './songs';

export const BANDS = 6;
const AHEAD = 0.25;

class Player extends EventTarget {
  index = 0;
  playing = false;
  /** The visitor asked to hear it. */
  heard = false;
  volume = 0.7;
  private from = 0;
  private started = 0;
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private group: GainNode | null = null;
  private eye!: AnalyserNode;
  private bins!: Uint8Array<ArrayBuffer>;
  private hiss!: AudioBuffer;
  private next = 0;
  private timer = 0;

  get song(): Song {
    return SONGS[this.index];
  }

  private clock() {
    return this.ctx && this.heard ? this.ctx.currentTime : performance.now() / 1000;
  }

  get position() {
    if (!this.playing) return this.from;
    const at = this.from + this.clock() - this.started;
    if (at >= this.song.length) {
      this.seek(0);
      return 0;
    }
    return Math.max(0, at);
  }

  private tell() {
    this.dispatchEvent(new Event('change'));
  }

  play(heard = this.heard) {
    const at = this.position;
    if (heard && !this.ctx) this.build();
    this.heard = heard;
    if (heard) void this.ctx!.resume();
    this.playing = true;
    this.start(at);
    this.tell();
  }

  pause() {
    this.from = this.position;
    this.playing = false;
    this.hush();
    this.tell();
  }

  seek(to: number) {
    this.from = Math.max(0, Math.min(this.song.length - 0.05, to));
    if (this.playing) this.start(this.from);
    this.tell();
  }

  skip(way: 1 | -1) {
    // Like most players: back starts the song again unless it just began.
    if (way < 0 && this.position > 3) return this.seek(0);
    this.index = (this.index + way + SONGS.length) % SONGS.length;
    this.seek(0);
  }

  setVolume(to: number) {
    this.volume = to;
    if (this.ctx) this.out.gain.setTargetAtTime(to * to, this.ctx.currentTime, 0.03);
    this.tell();
  }

  /** Six bars from 0 to 1. */
  levels(): number[] {
    if (!this.playing) return Array(BANDS).fill(0);
    if (this.ctx && this.heard && this.volume > 0.02) {
      this.eye.getByteFrequencyData(this.bins);
      return [2, 4, 7, 11, 17, 26].map((from, i, all) => {
        let most = 0;
        for (let b = from; b < (all[i + 1] ?? 40); b++) most = Math.max(most, this.bins[b]);
        return Math.min(1, Math.max(0, most / 255 - 0.18) * 1.5);
      });
    }
    // Not heard: work the bars out from the notes.
    const now = this.position;
    const bars = Array(BANDS).fill(0.08);
    for (const n of this.song.notes) {
      if (n.at > now) break;
      const age = now - n.at;
      if (age > 1.2 || n.kind === 'pad') continue;
      const band = n.kind === 'bass' ? 0 : n.kind === 'tick' ? 5 : 1 + (n.note % 4);
      const loud = Math.exp(-age * 3.6) * (n.kind === 'tick' ? 0.5 : 0.9);
      bars[band] = Math.max(bars[band], loud);
      if (band > 0) bars[band - 1] = Math.max(bars[band - 1], loud * 0.5);
    }
    return bars;
  }

  private build() {
    const ctx = (this.ctx = new AudioContext());
    this.out = ctx.createGain();
    this.out.gain.value = this.volume ** 2;
    this.eye = ctx.createAnalyser();
    this.eye.fftSize = 512;
    this.eye.smoothingTimeConstant = 0.6;
    this.bins = new Uint8Array(this.eye.frequencyBinCount);
    const soft = ctx.createDynamicsCompressor();
    this.eye.connect(soft).connect(this.out).connect(ctx.destination);
    this.hiss = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const data = this.hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }

  private hush() {
    clearInterval(this.timer);
    if (this.group && this.ctx) {
      const old = this.group;
      old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      setTimeout(() => old.disconnect(), 300);
      this.group = null;
    }
  }

  private start(at: number) {
    this.hush();
    this.from = at;
    this.started = this.clock();
    if (!this.heard || !this.ctx) return;
    const ctx = this.ctx;
    this.group = ctx.createGain();
    const echo = ctx.createDelay(1);
    const again = ctx.createGain();
    echo.delayTime.value = 0.29;
    again.gain.value = 0.28;
    this.group.connect(this.eye);
    this.group.connect(echo).connect(again).connect(echo);
    again.connect(this.eye);
    this.next = this.song.notes.findIndex((n) => n.at >= at - 0.02);
    const plan = () => {
      const now = this.position;
      const { notes } = this.song;
      while (this.next >= 0 && this.next < notes.length && notes[this.next].at < now + AHEAD) {
        const n = notes[this.next++];
        this.sound(n, this.started + n.at - this.from);
      }
    };
    plan();
    this.timer = window.setInterval(plan, 60);
  }

  private sound(n: { note: number; long: number; loud: number; kind: string }, when: number) {
    const ctx = this.ctx!;
    if (!this.group) return;
    const at = Math.max(when, ctx.currentTime);
    const gain = ctx.createGain();
    gain.connect(this.group);
    if (n.kind === 'tick') {
      const s = ctx.createBufferSource();
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 6000;
      s.buffer = this.hiss;
      gain.gain.value = n.loud * 2;
      s.connect(high).connect(gain);
      s.start(at);
      return;
    }
    const pad = n.kind === 'pad';
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(pad ? 900 : n.kind === 'bass' ? 500 : 2600, at);
    if (n.kind === 'pluck') low.frequency.exponentialRampToValueAtTime(500, at + n.long * 0.6);
    low.connect(gain);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(n.loud, at + (pad ? 0.5 : 0.008));
    if (pad) gain.gain.setValueAtTime(n.loud, at + n.long * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + n.long);
    for (const off of pad ? [-6, 6] : [0]) {
      const o = ctx.createOscillator();
      o.type = pad ? 'sawtooth' : 'triangle';
      o.frequency.value = 440 * 2 ** ((n.note - 69) / 12);
      o.detune.value = off;
      o.connect(low);
      o.start(at);
      o.stop(at + n.long + 0.05);
    }
  }
}

export const player = new Player();
