/** Small moving drawings of where to click. The first four are the app's own,
 *  from crates/skylight/src/views/guide.rs, with its sizes, colours and times.
 *  The others are made the same way. */
import { ICONS } from '../island/icons';

export const SIZE = [572, 250] as const;
const [W, H] = SIZE;
const PAGE = '#2b2d33';
const PANEL = '#373840';
const FIELD = '#1c1d22';
const VIOLET = '#5966f2';
const GREEN = '#249952';
const TOP = '#404149';
const BLUE = '#0067b8';
/** The bar of the browser. */
const BAR = 30;

type At = readonly [number, number];
type Part = readonly [from: number, to: number, drawing: string];
export interface Script {
  long: number;
  /** Where the cursor is, and when. Empty where there is none to see. */
  path: readonly (readonly [number, At])[];
  clicks: readonly number[];
  page: string;
  parts: readonly Part[];
}

const card = (x: number, y: number, w: number, h: number, r: number, fill: string, alpha = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" fill-opacity="${alpha}"/>`;
const white = (x: number, y: number, w: number, h: number, r: number, alpha: number) => card(x, y, w, h, r, '#fff', alpha);
const frame = (x: number, y: number, w: number, h: number, r: number, pen: number, stroke = '#fff', alpha = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${stroke}" stroke-opacity="${alpha}" stroke-width="${pen}"/>`;
const disc = (x: number, y: number, r: number, fill = '#fff', alpha = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" fill-opacity="${alpha}"/>`;
const word = (text: string, size: number, weight: number, align: 'left' | 'center', x: number, y: number, w: number, h: number, alpha = 1, fill = '#fff') =>
  `<text x="${align === 'left' ? x : x + w / 2}" y="${y + h / 2}" font-size="${size}" font-weight="${weight}" text-anchor="${align === 'left' ? 'start' : 'middle'}" dominant-baseline="central" fill="${fill}" fill-opacity="${alpha}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
const press = (text: string, x: number, y: number, w: number, h: number, tint: string) => card(x, y, w, h, 6, tint) + word(text, 12, 640, 'center', x, y, w, h);
/** Stands for text that does not matter here. */
const dull = (x: number, y: number, w: number, alpha: number) => white(x, y, w, 7, 3.5, alpha);
/** An icon of the app, centred on a point. */
const icon = (name: keyof typeof ICONS, x: number, y: number, size: number, color = '#fff') => {
  const [fill, line, edge, pen] = ICONS[name];
  return `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${
    fill ? `<path d="${fill}" fill="${color}" stroke-width="${edge}"/>` : ''}${line ? `<path d="${line}" fill="none" stroke-width="${pen}"/>` : ''}</g>`;
};
const check = (x: number, y: number, size: number) => icon('check', x, y, size);
const toggle = (x: number, y: number, on: boolean) => card(x, y, 40, 22, 11, on ? GREEN : '#fff', on ? 1 : 0.22) + disc(x + (on ? 29 : 11), y + 11, 8.5);
const tick = (x: number, y: number) => card(x, y, 14, 14, 4, VIOLET) + check(x + 7, y + 7, 12);
const veil = card(0, 0, W, H, 12, '#000', 0.4);

/** The top of a window: round above, straight below. */
const head = `<path d="M0 ${BAR}V12Q0 0 12 0H${W - 12}Q${W} 0 ${W} 12V${BAR}Z" fill="${TOP}"/>` + [0, 1, 2].map((i) => disc(16 + i * 13, BAR / 2, 4, '#fff', 0.2)).join('');
const window_ = (title: string) => card(0, 0, W, H, 12, PAGE) + head + word(title, 11, 560, 'left', 62, 6, 300, 18, 0.7);
const browser = card(0, 0, W, H, 12, PAGE) + head + white(62, 6, 300, 18, 9, 0.07) + word('discord.com/developers/applications', 11, 480, 'left', 74, 6, 280, 18, 0.6);
const side = (name: string, at: number, under = browser) =>
  under +
  [0, 1, 2, 3, 4].map((i) => {
    const y = 48 + i * 32;
    return i === at ? white(12, y - 8, 104, 24, 6, 0.13) + word(name, name.length > 12 ? 9.6 : 11.5, 600, 'left', 20, y - 8, 92, 24) : dull(22, y, 58 + ((i * 17) % 30), 0.12);
  }).join('') +
  white(128, BAR, 1, H - BAR, 0, 0.07);

/* Discord, as in the app */

const list = browser + word('Applications', 17, 680, 'left', 24, 48, 200, 28, 0.95) + press('New Application', 430, 49, 120, 28, VIOLET) +
  [0, 1, 2, 3].map((i) => {
    const x = 24 + i * 133;
    return card(x, 96, 121, 120, 9, PANEL) + disc(x + 60, 142, 21, '#fff', 0.08) + dull(x + 28, 184, 64, 0.12);
  }).join('');
const askName = card(0, BAR, W, H - BAR, 0, '#000', 0.5) + card(151, 52, 270, 176, 10, PANEL) +
  word('Create an application', 14, 660, 'center', 151, 60, 270, 24) + word('NAME', 9.5, 640, 'left', 170, 90, 100, 16, 0.6) +
  card(170, 108, 232, 30, 6, FIELD) + frame(172, 155, 14, 14, 4, 1.4, '#fff', 0.5) + dull(196, 158.5, 150, 0.18) +
  word('Cancel', 12, 560, 'center', 270, 191, 60, 28, 0.7) + press('Create', 340, 191, 64, 28, VIOLET);

const about = side('General', 0) + word('General Information', 16, 680, 'left', 150, 42, 260, 26, 0.95) + white(150, 80, 60, 50, 9, 0.07) +
  dull(226, 88, 120, 0.13) + dull(226, 106, 250, 0.09) + word('APPLICATION ID', 10, 660, 'left', 170, 138, 200, 16, 0.65) +
  word('1234567890123456789', 13, 500, 'left', 170, 153, 260, 20, 0.95) + press('Copy', 170, 176, 74, 26, VIOLET) + dull(170, 222, 210, 0.09);

const access = side('OAuth2', 1) + word('Public Client', 14, 640, 'left', 150, 56, 200, 24, 0.95) + dull(150, 85, 230, 0.1) + toggle(500, 67, false) +
  white(150, 107, 392, 1, 0, 0.08) + word('Redirects', 14, 640, 'left', 150, 118, 200, 24, 0.95) + dull(150, 149, 260, 0.1) + press('Add Redirect', 150, 168, 104, 28, VIOLET);
const address = card(150, 166, 392, 32, 6, FIELD) + frame(150.5, 166.5, 391, 31, 6, 1.2, VIOLET) + word('http://127.0.0.1', 13, 520, 'left', 162, 166, 360, 32, 0.95);
const unsaved = card(142, 206, 416, 36, 8, FIELD) + word('You have unsaved changes', 11.5, 520, 'left', 156, 206, 220, 36, 0.8) + press('Save Changes', 440, 211, 108, 26, GREEN);
const saved = disc(494, 224, 12, GREEN) + check(494, 224, 17);

const question = card(0, 0, W, H, 12, PAGE) + `<path d="M150 0H12Q0 0 0 12V${H - 12}Q0 ${H} 12 ${H}H150Z" fill="${FIELD}"/>` +
  [0, 1, 2, 3, 4, 5].map((i) => disc(28, 32 + i * 34, 10, '#fff', 0.1) + dull(48, 32 + i * 34 - 3.5, 50 + ((i * 19) % 34), 0.1)).join('') +
  veil + card(156, 18, 260, 214, 11, PANEL) + card(268, 30, 36, 36, 9, '#40a3ff') + icon('logo', 286, 48, 25) +
  word('My island', 14, 660, 'center', 156, 72, 260, 22) + word('wants to access your account', 11.5, 480, 'center', 156, 92, 260, 18, 0.6) +
  [0, 1].map((i) => disc(184, 130 + i * 24, 8, GREEN) + check(184, 130 + i * 24, 12) + dull(202, 130 + i * 24 - 3.5, 180 - i * 40, 0.15)).join('') +
  white(156, 184, 260, 1, 0, 0.08) + word('Cancel', 12, 560, 'center', 172, 197, 60, 28, 0.7) + press('Authorize', 322, 197, 84, 28, VIOLET);
const done = card(156, 18, 260, 214, 11, PANEL) + disc(286, 125, 30, GREEN) + check(286, 125, 42);

/* Telegram */

const notify = window_('Telegram · Notifications and Sounds') + word('Desktop notifications', 14, 600, 'left', 60, 74, 300, 24) + toggle(470, 75, false) +
  white(60, 119, 450, 1, 0, 0.08) + word('Use Windows notifications', 14, 600, 'left', 60, 140, 300, 24) + toggle(470, 141, false) +
  white(60, 185, 450, 1, 0, 0.08) + dull(60, 208, 220, 0.09);
const alerts = (on: boolean) => side('Alerts', 2, window_('Skylight settings')) + word('Notifications', 16, 680, 'left', 150, 44, 260, 26, 0.95) +
  card(150, 82, 392, 52, 9, PANEL) + word('Telegram', 13, 640, 'left', 166, 90, 200, 18) + word('Shows who wrote, never what they wrote', 10.5, 480, 'left', 166, 109, 280, 16, 0.6) + toggle(486, 97, on);
const hide = card(150, 144, 392, 52, 9, PANEL) + word('Hide the Telegram pop-up', 13, 640, 'left', 166, 152, 260, 18) +
  word('Click Telegram there, then turn off notification banners', 10.5, 480, 'left', 166, 171, 330, 16, 0.6) + word('›', 20, 500, 'center', 504, 158, 24, 22, 0.8);
const banners = window_('Settings · Notifications · Telegram') + word('Notifications', 14, 640, 'left', 60, 48, 200, 24) + toggle(470, 49, true) +
  white(60, 88, 450, 1, 0, 0.08) + tick(62, 108) + word('Show notification banners', 13, 560, 'left', 90, 105, 320, 20) +
  tick(62, 148) + word('Show notifications in notification center', 13, 560, 'left', 90, 145, 320, 20) + dull(60, 196, 260, 0.09);
const unticked = card(61, 107, 16, 16, 4, PAGE) + frame(62, 108, 14, 14, 4, 1.4, '#fff', 0.6);

/* Windows */

const terminal = (title: string) => card(0, 0, W, H, 12, '#070b18') + head + word(title, 11, 560, 'left', 62, 6, 300, 18, 0.7);
const line = (text: string, y: number, fill = '#fff', alpha = 1) => `<g xml:space="preserve" font-family="Consolas, ui-monospace, Menlo, monospace">${word(text, 12.5, 450, 'left', 22, y, 540, 20, alpha, fill)}</g>`;

const smart = card(0, 0, W, H, 12, BLUE) + word('Windows protected your PC', 21, 560, 'left', 34, 28, 440, 30) +
  word('Microsoft Defender SmartScreen prevented an unrecognized', 12, 460, 'left', 34, 72, 500, 18) +
  word('app from starting. Running this app might put your PC at risk.', 12, 460, 'left', 34, 90, 500, 18);
const moreLink = word('More info', 12, 640, 'left', 34, 116, 80, 20) + white(34, 134, 56, 1, 0, 0.9);
const dontRun = frame(440, 202, 100, 28, 2, 1.4) + word("Don't run", 12, 560, 'center', 440, 202, 100, 28);
const app = word('App:       SkylightSetup.exe', 12, 460, 'left', 34, 124, 400, 18) + word('Publisher: Unknown publisher', 12, 460, 'left', 34, 144, 400, 18);
const runButton = frame(326, 202, 100, 28, 2, 1.4) + word('Run anyway', 12, 560, 'center', 326, 202, 100, 28);

/* macOS */

const dialog = (title: string, under: string, buttons: string) => card(0, 0, W, H, 12, PAGE) + veil + card(156, 16, 260, 218, 14, PANEL) +
  card(266, 30, 40, 40, 10, '#40a3ff') + icon('logo', 286, 50, 28) + word(title, 13, 680, 'center', 156, 80, 260, 20) +
  word(under, 10.5, 480, 'center', 156, 102, 260, 18, 0.7) + dull(196, 130, 180, 0.12) + buttons;
const blocked = dialog('“Skylight” Not Opened', 'Apple could not check it for malware.', press('Done', 172, 156, 228, 28, VIOLET) + press('Move to Trash', 172, 192, 228, 28, '#55565e'));
const confirm = dialog('Open “Skylight”?', 'Apple could not check it for malware.', press('Open Anyway', 172, 156, 228, 28, '#55565e') + press('Done', 172, 192, 228, 28, VIOLET));
const privacy = side('Privacy & Security', 3, window_('System Settings')) + word('Security', 16, 680, 'left', 150, 44, 260, 26, 0.95) +
  dull(150, 84, 260, 0.1) + card(150, 106, 392, 92, 9, PANEL) + word('“Skylight” was blocked to protect your Mac.', 12, 560, 'left', 166, 118, 360, 20) +
  press('Open Anyway', 420, 156, 108, 28, '#55565e') + dull(150, 218, 220, 0.09);
const opened = card(0, BAR, W, H - BAR, 0, '#000', 0.4) + card(226, 78, 120, 110, 14, PANEL) + disc(286, 133, 30, GREEN) + check(286, 133, 42);

/* Linux */

const island = (x: number, w: number, h: number) => card(x, 0, w, h, Math.min(h / 2, 22), '#000');
const desktop = card(0, 0, W, H, 12, '#2f4a75');

const still: Script['path'] = [];
/** The cursor comes from the side, clicks once or twice, and goes back. */
const once = (at: At, rest: At = [470, 215]): Script['path'] => [[0, rest], [1100, at], [3900, at], [4400, rest]];
const twice = (a: At, b: At): Script['path'] => [[0, [430, 215]], [900, a], [1800, a], [2600, b], [4600, b], [5200, [430, 215]]];

export const SCREENS = {
  make: {
    long: 6400,
    path: [[0, [330, 215]], [900, [490, 63]], [1500, [490, 63]], [2100, [250, 124]], [3000, [250, 124]], [3400, [179, 162]], [3900, [179, 162]], [4400, [379, 205]], [5900, [379, 205]], [6400, [330, 215]]],
    clicks: [1100, 2250, 3550, 4600],
    page: list,
    parts: [[1250, 5900, askName], [2500, 5900, word('My island', 13, 500, 'left', 181, 108, 200, 30, 0.95)], [3650, 5900, tick(172, 155)]],
  },
  copy: { long: 4400, path: once([207, 187], [420, 215]), clicks: [1400], page: about, parts: [[1550, 3900, press('Copied!', 170, 176, 74, 26, GREEN)]] },
  allow: {
    long: 7600,
    path: [[0, [400, 130]], [800, [520, 78]], [1700, [520, 78]], [2400, [215, 182]], [3900, [215, 182]], [4700, [494, 223]], [7100, [494, 223]], [7600, [400, 130]]],
    clicks: [1100, 2650, 5000],
    page: access,
    parts: [[1200, 7100, toggle(500, 67, true)], [1500, 5200, unsaved], [2750, 7100, address], [5200, 7100, saved]],
  },
  approve: { long: 4600, path: [[0, [470, 120]], [1100, [366, 212]], [4100, [366, 212]], [4600, [470, 120]]], clicks: [1400], page: question, parts: [[1650, 4100, done]] },

  notify: { long: 5200, path: twice([490, 86], [490, 152]), clicks: [1200, 2900], page: notify, parts: [[1300, 4900, toggle(470, 75, true)], [3000, 4900, toggle(470, 141, true)]] },
  pick: { long: 4400, path: once([506, 108]), clicks: [1400], page: alerts(false), parts: [[1550, 3900, toggle(486, 97, true)], [1750, 3900, hide]] },
  popup: { long: 4400, path: once([516, 170], [330, 225]), clicks: [1400], page: alerts(true) + hide, parts: [[1550, 3900, frame(150.5, 144.5, 391, 51, 9, 1.6, VIOLET)]] },
  banner: { long: 4400, path: once([69, 115], [240, 215]), clicks: [1400], page: banners, parts: [[1550, 3900, unticked]] },

  hash: {
    long: 5200, path: still, clicks: [],
    page: terminal('Windows PowerShell') + line('PS> Get-FileHash SkylightSetup.exe', 46),
    parts: [[900, 4800, line('Algorithm   Hash', 84, '#97a3bf') + line('SHA256      4F9A…C21B   ← compare all of it', 108, '#4be077')]],
  },
  moreInfo: {
    long: 4400, path: once([62, 126], [320, 210]), clicks: [1400],
    page: smart + moreLink + dontRun,
    parts: [[1550, 3900, card(30, 114, 190, 52, 0, BLUE) + app + runButton]],
  },
  runAnyway: { long: 4400, path: once([376, 216], [220, 170]), clicks: [1400], page: smart + app + dontRun + runButton, parts: [[1550, 3900, frame(324, 200, 104, 32, 3, 2)]] },

  blocked: { long: 4400, path: once([286, 170]), clicks: [1400], page: blocked, parts: [[1550, 3900, card(150, 10, 272, 230, 14, PAGE)]] },
  anyway: { long: 4400, path: once([474, 170], [250, 225]), clicks: [1400], page: privacy, parts: [[1550, 3900, frame(418, 154, 112, 32, 8, 2, VIOLET)]] },
  confirm: { long: 4400, path: once([286, 170]), clicks: [1400], page: confirm, parts: [[1650, 3900, opened]] },

  unpack: {
    long: 5600, path: still, clicks: [],
    page: terminal('Terminal') + line('$ tar -xzf skylight-linux-x86_64.tar.gz', 46),
    parts: [[900, 5200, line('$ ./skylight-linux-x86_64/install.sh', 76)], [2000, 5200, line('Installed to ~/.local/share/Skylight.', 106, '#4be077')]],
  },
  packages: {
    long: 5600, path: still, clicks: [],
    page: terminal('Terminal') + line('$ sudo apt install pipewire-bin wireplumber …', 46),
    parts: [[900, 5200, line('[sudo] password for you:', 76, '#97a3bf')], [2200, 5200, line('Setting up wireplumber …', 106, '#4be077')]],
  },
  look: {
    long: 4600, path: [[0, [430, 200]], [1100, [286, 14]], [4100, [286, 14]], [4600, [430, 200]]], clicks: [],
    page: desktop + island(231, 110, 28),
    parts: [[1200, 4100, island(146, 280, 118) + icon('logo', 176, 30, 22) + dull(200, 26.5, 120, 0.4) + dull(166, 62, 240, 0.18) + dull(166, 86, 180, 0.18)]],
  },
} satisfies Record<string, Script>;

export type ScreenName = keyof typeof SCREENS;
