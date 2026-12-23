/** Two short songs written for this site, as notes and words. */

export interface Note {
  at: number;
  /** MIDI number. */
  note: number;
  long: number;
  loud: number;
  kind: 'pad' | 'bass' | 'pluck' | 'tick';
}
export interface Song {
  title: string;
  artist: string;
  /** Colours of the artwork. The first also colours the waveform. */
  colours: [string, string, string];
  length: number;
  notes: Note[];
  lines: { at: number; text: string }[];
}

interface Sheet {
  title: string;
  artist: string;
  colours: [string, string, string];
  /** Beats a minute, four beats to a bar, one line of words to a bar. */
  pace: number;
  chords: number[][];
  tune: number[];
  words: string[];
}

function write({ title, artist, colours, pace, chords, tune, words }: Sheet): Song {
  const beat = 60 / pace;
  const bar = beat * 4;
  const bars = words.length + 2;
  const notes: Note[] = [];
  for (let b = 0; b < bars; b++) {
    const chord = chords[b % chords.length];
    const from = b * bar;
    for (const note of chord) notes.push({ at: from, note, long: bar * 1.05, loud: 0.05, kind: 'pad' });
    notes.push({ at: from, note: chord[0] - 24, long: beat * 2.2, loud: 0.2, kind: 'bass' });
    notes.push({ at: from + beat * 2.5, note: chord[0] - 24, long: beat * 1.2, loud: 0.13, kind: 'bass' });
    for (let i = 0; i < 8; i++) {
      const step = tune[(b * 8 + i) % tune.length];
      if (step >= 0) {
        const note = chord[step % chord.length] + 12 * (1 + Math.floor(step / chord.length));
        // Every second one comes late, for a lazy swing.
        notes.push({ at: from + (i + (i % 2 ? 0.16 : 0)) * beat / 2, note, long: beat * 1.4, loud: i % 4 ? 0.075 : 0.11, kind: 'pluck' });
      }
      if (b > 0 && b < bars - 1 && i % 2) notes.push({ at: from + (i + 0.16) * beat / 2, note: 0, long: 0.05, loud: 0.03, kind: 'tick' });
    }
  }
  notes.sort((a, b) => a.at - b.at);
  return { title, artist, colours, length: bars * bar, notes, lines: words.map((text, i) => ({ at: (i + 1) * bar, text })) };
}

export const SONGS: Song[] = [
  write({
    title: 'Leave the Window Open',
    artist: 'The Skylights',
    colours: ['#8fd3ff', '#ffb786', '#1570f2'],
    pace: 76,
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]],
    tune: [0, 2, 4, 3, -1, 5, 4, 2, 1, 2, 3, -1, 4, 3, 2, -1],
    words: [
      'Morning slips in through the glass',
      'I leave the window open',
      'Let the little minutes pass',
      'Half a thing unspoken',
      'Blue, blue over me',
      'Nowhere else I need to be',
      'Evening pours its amber in',
      'I leave the window open',
      'Stars come out on paper skin',
      'All the quiet unbroken',
      'Blue, blue over me',
      'Stay a while and look with me',
    ],
  }),
  write({
    title: 'Green Light',
    artist: 'Night Build',
    colours: ['#6ee7a0', '#2a1a6e', '#0b3d4a'],
    pace: 88,
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [52, 56, 59, 62]],
    tune: [0, -1, 3, 2, 4, -1, 3, -1, 5, 4, -1, 2, 3, -1, 1, 2],
    words: [
      'Cursor blinking in the dark',
      'One more build before I go',
      'Fans are humming like a car',
      'Somewhere on an empty road',
      'Green light, green light',
      'Tell me that it passed tonight',
      'Close the lid and let it glow',
      'Green light, let me go',
    ],
  }),
];

/** The line being sung, or -1 before the first. */
export function lineAt(song: Song, time: number) {
  let line = -1;
  while (line + 1 < song.lines.length && song.lines[line + 1].at <= time) line++;
  return line;
}
