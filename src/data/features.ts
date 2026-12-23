import type { IconName } from '../island/icons';

export interface Feature {
  name: string;
  text: string;
  icon: IconName;
  /** What the island shows when asked: a card or an alert. */
  show?: string;
}
export const GROUPS: { id: string; name: string; intro: string; list: Feature[] }[] = [
  {
    id: 'music', name: 'Music', intro: 'One bar for everything that plays, whatever app it comes from.',
    list: [
      { name: 'Live waveform', icon: 'note', show: 'music', text: 'Artwork, title and a waveform that follows the real sound. Click the title to go to the app that is playing.' },
      { name: 'Synced lyrics', icon: 'quote', show: 'lyrics', text: 'Two lines at the bottom, or the whole song over the colours of its artwork. Read ahead, and it returns to the song by itself. Khmer lyrics have their own font.' },
      { name: 'Every player', icon: 'mixer', text: 'An icon for each player, and a volume for each app that makes sound. Star a favourite and it wins whenever it plays.' },
      { name: 'Your song stays', icon: 'star', text: 'Music apps win over web browsers, so a video in a tab does not replace your song.' },
    ],
  },
  {
    id: 'alerts', name: 'Alerts', intro: 'A few seconds each, then the island is small again.',
    list: [
      { name: 'Power', icon: 'bolt', show: 'charge', text: 'Plugged in, unplugged, low battery, energy saver and power mode.' },
      { name: 'Bluetooth', icon: 'earbuds', show: 'buds', text: 'Shows when a device connects or leaves, with its battery level if it tells one.' },
      { name: 'Notifications', icon: 'bell', text: 'Nothing from other apps appears until you pick them in the settings.' },
      { name: 'Builds and tests', icon: 'prompt', show: 'build', text: 'Put sky in front of a command, and the island shows when it passes or fails.' },
    ],
  },
  {
    id: 'calls', name: 'Calls', intro: 'See that your microphone is on, and turn it off from anywhere.',
    list: [
      { name: 'Microphone', icon: 'mic', text: 'A small microphone sits beside the bar while an app listens. Open it for the time, the app volume and a mute button.' },
      { name: 'Who is talking', icon: 'headphones', text: 'With Discord connected, you see the face of whoever talks, and can mute or deafen. Discord may limit this to accounts added as testers.' },
    ],
  },
  {
    id: 'work', name: 'Work', intro: 'For long days at the same desk.',
    list: [
      { name: 'Focus timer', icon: 'timer', show: 'focus', text: '25 minutes of work, 5 minutes of break, and round again. Both lengths can change, and your music can pause for the breaks.' },
      { name: 'Memory', icon: 'gauge', show: 'memory', text: 'The total and the four largest apps. A small ring appears by itself only when memory runs low.' },
      { name: 'AI limits', icon: 'prompt', show: 'ai', text: 'How much of your Claude Code and Codex limits is used, and which session needs you, in Antigravity too.' },
      { name: 'Reply from the island', icon: 'send', show: 'done', text: 'When an AI session finishes, read what it says and write back. No need to find its window.' },
      { name: 'Out of the way', icon: 'island', text: 'The island hides while a window sits where it is. Rest the pointer on the top edge to call it back.' },
    ],
  },
];
