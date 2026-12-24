/** Small moving drawings of where to click. The first four are the app's own,
 *  from crates/skylight/src/views/guide.rs, with its sizes, colours and times.
 *  The others are made the same way, but each looks like the program it shows. */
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
  /** On a bright page the ring of a click is dark. */
  bright?: boolean;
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
/** The paper plane of Telegram, in a circle of this radius. */
const plane = (x: number, y: number, r: number) =>
  `<path transform="translate(${x} ${y}) scale(${r / 12})" d="M-6.700 0.100L5.700 -4.900Q6.700 -5.200 6.500 -4.100L4.500 5.300Q4.200 6.300 3.200 5.700L0.200 3.500L-1.300 4.900Q-1.8 5.300 -1.900 4.600L-2.300 1.900L3.500 -3.200L-3.500 1.200L-6.600 0.900Q-7.500 0.500 -6.700 0.100Z" fill="#fff"/>`;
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
const gradient = (id: string, from: string, to: string, over: string) =>
  `<defs><linearGradient id="${id}" x2="0.4" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>${over}`;
/** Dark on a bright window. */
const INK = '#1b1c1f';
const ink = (text: string, size: number, weight: number, x: number, y: number, w: number, h: number, alpha = 1, align: 'left' | 'center' = 'left') => word(text, size, weight, align, x, y, w, h, alpha, INK);
const gone = (x: number, y: number, w: number, alpha = 0.12) => card(x, y, w, 7, 3.5, INK, alpha);
/** The three buttons of a window on Windows. */
const controls = (stroke: string) => `<g fill="none" stroke="${stroke}" stroke-width="1">` +
  `<path d="M${W - 98} 15h9"/><rect x="${W - 62}" y="10.5" width="9" height="9" rx="1.5"/><path d="M${W - 26} 10.5l9 9M${W - 17} 10.5l-9 9"/></g>`;
const browser = card(0, 0, W, H, 12, PAGE) + head + white(62, 6, 300, 18, 9, 0.07) + word('discord.com/developers/applications', 11, 480, 'left', 74, 6, 280, 18, 0.6);
const side = (name: string, at: number) =>
  browser +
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

/* Telegram: its bright look, with the chats beside the settings */

const SEND = '#40a7e3';
const people = [['#e17076', 'A'], ['#7bc862', 'M'], ['#65aadd', 'J'], ['#ee7aae', 'S']];
/** Telegram's switch is a thin bar with a ring on it. */
const slide = (x: number, y: number, on: boolean) => card(x + 2, y + 4, 28, 12, 6, on ? SEND : '#c3c8cd') + disc(x + (on ? 25 : 8), y + 10, 8.5, on ? SEND : '#c3c8cd') + disc(x + (on ? 25 : 8), y + 10, 6.5);
const notify = card(0, 0, W, H, 12, '#fff') + `<path d="M0 ${H - 12}V12Q0 0 12 0H168V${H}H12Q0 ${H} 0 ${H - 12}Z" fill="#f1f3f5"/>` + controls('#8a9299') +
  card(12, 12, 144, 24, 12, '#fff') + ink('Search', 11, 480, 26, 12, 80, 24, 0.45) +
  people.map(([hue, letter], i) => {
    const y = 48 + i * 49;
    return (i === 0 ? card(0, y - 4, 168, 46, 0, SEND) : '') + disc(30, y + 19, 16, hue) + word(letter, 14, 640, 'center', 14, y + 3, 32, 32) +
      (i === 0 ? white(54, y + 9, 60, 7, 3.5, 0.95) + white(54, y + 23, 92, 7, 3.5, 0.6) : gone(54, y + 9, 46 + i * 8, 0.4) + gone(54, y + 23, 96 - i * 11));
  }).join('') + card(168, 0, 1, H, 0, INK, 0.08) +
  `<path d="M200 23.5h-11m5 -5l-5 5l5 5" fill="none" stroke="#7d868d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` +
  ink('Notifications and Sounds', 14, 660, 214, 13, 260, 22) + card(169, 46, W - 169, 1, 0, INK, 0.07) +
  word('Global settings', 12.5, 640, 'left', 190, 60, 260, 20, 1, '#168acd') +
  ink('Desktop notifications', 13, 480, 190, 88, 280, 24) + slide(514, 90, false) + ink('Flash the taskbar icon', 13, 480, 190, 120, 280, 24) + slide(514, 122, true) +
  card(169, 156, W - 169, 8, 0, '#f1f3f5') + word('System integration', 12.5, 640, 'left', 190, 172, 260, 20, 1, '#168acd') +
  ink('Use Windows notifications', 13, 480, 190, 200, 280, 24) + slide(514, 202, false);

/* Skylight's own settings, from settings.rs */

const ROW = '#29292b';
const pages = [['drop', '#5e5ce6', 'Appearance'], ['island', '#55565c', 'Island'], ['bell', '#ff453a', 'Alerts'], ['note', '#ff2d6b', 'Music'], ['prompt', '#d9772f', 'AI tools'], ['timer', '#ff9f0a', 'Focus timer']] as const;
const flip = (x: number, y: number, on: boolean) => card(x, y, 38, 22, 11, on ? '#30d158' : '#fff', on ? 1 : 0.2) + disc(x + (on ? 27 : 11), y + 11, 9);
const alerts = (on: boolean) => card(0, 0, W, H, 12, '#1c1c1e') + `<path d="M148 0H12Q0 0 0 12V${H - 12}Q0 ${H} 12 ${H}H148Z" fill="#141416"/>` +
  gradient('sky-logo', '#5cb8ff', '#1f7dfa', card(14, 12, 20, 20, 5.5, 'url(#sky-logo)')) + icon('logo', 24, 22, 14) + word('Skylight', 12.5, 640, 'left', 42, 12, 90, 20) +
  pages.map(([name, hue, label], i) => {
    const y = 42 + i * 33;
    return (label === 'Alerts' ? white(8, y, 132, 28, 7, 0.16) : '') + card(15, y + 5, 18, 18, 5, hue) + icon(name, 24, y + 14, 12) + word(label, 11.5, 560, 'left', 42, y, 96, 28, 0.92);
  }).join('') +
  word('Alerts', 17, 680, 'left', 170, 14, 200, 26) + word('Notifications', 10.5, 560, 'left', 182, 58, 200, 16, 0.55) +
  card(170, 80, 380, 54, 10, ROW) + disc(196, 107, 13, '#2aabee') + plane(196, 107, 13) +
  word('Telegram', 13, 580, 'left', 220, 88, 200, 20) + word('Shows who wrote, never what they wrote', 10.5, 480, 'left', 220, 107, 280, 16, 0.55) + flip(498, 96, on);
const hide = `<path d="M170 134H550V178Q550 188 540 188H180Q170 188 170 178Z" fill="${ROW}"/><path d="M170 124H550V134H170Z" fill="${ROW}"/>` + white(186, 134, 364, 1, 0, 0.1) +
  word('Hide the Telegram pop-up', 13, 580, 'left', 186, 142, 260, 20) +
  word('Click Telegram there, then turn off notification banners', 10.5, 480, 'left', 186, 161, 320, 16, 0.55) + `<path d="M524 156l5 5l-5 5" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

/* The settings of Windows 11 */

const ACCENT = '#0067c0';
const glide = (x: number, y: number, on: boolean) => (on ? card(x, y, 40, 20, 10, ACCENT) : frame(x + 0.5, y + 0.5, 39, 19, 9.5, 1, INK, 0.6)) + disc(x + (on ? 30 : 10), y + 10, 6, on ? '#fff' : INK, on ? 1 : 0.6);
const box = (x: number, y: number) => card(x, y, 18, 18, 4, ACCENT) + check(x + 9, y + 9, 14);
const banners = card(0, 0, W, H, 12, '#f3f3f3') + ink('Settings', 11, 480, 18, 6, 120, 18, 0.75) + controls('#3c3d40') +
  word('Notifications', 17, 460, 'left', 24, 36, 130, 28, 0.6, INK) + ink('›', 17, 460, 137, 35, 12, 28, 0.6) + disc(166, 50, 10, '#2aabee') + plane(166, 50, 10) + ink('Telegram', 17, 660, 183, 36, 200, 28) +
  card(24, 74, 524, 44, 6, '#fff') + frame(24.5, 74.5, 523, 43, 6, 1, INK, 0.08) + ink('Notifications', 13, 520, 42, 74, 200, 44) + ink('On', 12, 480, 462, 74, 24, 44) + glide(492, 86, true) +
  card(24, 124, 524, 108, 6, '#fff') + frame(24.5, 124.5, 523, 107, 6, 1, INK, 0.08) +
  box(42, 140) + ink('Show notification banners', 13, 480, 72, 139, 320, 20) +
  box(42, 172) + ink('Show notifications in notification center', 13, 480, 72, 171, 320, 20) + gone(72, 210, 190);
const unticked = card(41, 139, 20, 20, 4, '#fff') + frame(42.5, 140.5, 17, 17, 4, 1.2, INK, 0.6);

/* Windows */

const terminal = (title: string) => card(0, 0, W, H, 12, '#070b18') + head + word(title, 11, 560, 'left', 62, 6, 300, 18, 0.7);
const shell = card(0, 0, W, H, 12, '#0c0c0c') + `<path d="M0 ${BAR}V12Q0 0 12 0H${W - 12}Q${W} 0 ${W} 12V${BAR}Z" fill="#2b2b2b"/><path d="M10 ${BAR}V12Q10 6 16 6H178Q184 6 184 12V${BAR}Z" fill="#0c0c0c"/>` +
  card(20, 11, 14, 13, 3, '#2a5fb4') + word('›', 12, 700, 'center', 20, 9.5, 13, 14) + word('Windows PowerShell', 11, 520, 'left', 42, 8, 140, 18, 0.9) + controls('#d0d0d0');
const line = (text: string, y: number, fill = '#fff', alpha = 1) => `<g xml:space="preserve" font-family="Consolas, ui-monospace, Menlo, monospace">${word(text, 12.5, 450, 'left', 22, y, 540, 20, alpha, fill)}</g>`;

const smart = card(0, 0, W, H, 12, BLUE) + word('Windows protected your PC', 21, 560, 'left', 34, 28, 440, 30) +
  word('Microsoft Defender SmartScreen prevented an unrecognized', 12, 460, 'left', 34, 72, 500, 18) +
  word('app from starting. Running this app might put your PC at risk.', 12, 460, 'left', 34, 90, 500, 18);
const moreLink = word('More info', 12, 640, 'left', 34, 116, 80, 20) + white(34, 134, 56, 1, 0, 0.9);
const dontRun = frame(440, 202, 100, 28, 2, 1.4) + word("Don't run", 12, 560, 'center', 440, 202, 100, 28);
const app = word('App:       SkylightSetup.exe', 12, 460, 'left', 34, 124, 400, 18) + word('Publisher: Unknown publisher', 12, 460, 'left', 34, 144, 400, 18);
const runButton = frame(326, 202, 100, 28, 2, 1.4) + word('Run anyway', 12, 560, 'center', 326, 202, 100, 28);

/* macOS: its alert over a desktop, and its bright settings */

const AQUA = '#0a7aff';
const apple = gradient('mac-sky', '#3c6fd8', '#e58fb0', card(0, 0, W, H, 12, 'url(#mac-sky)')) +
  `<path d="M0 ${H - 60}Q130 ${H - 120} 290 ${H - 66}T${W} ${H - 92}V${H - 12}Q${W} ${H} ${W - 12} ${H}H12Q0 ${H} 0 ${H - 12}Z" fill="#26306f" fill-opacity="0.45"/>` +
  `<path d="M0 20V12Q0 0 12 0H${W - 12}Q${W} 0 ${W} 12V20Z" fill="#fff" fill-opacity="0.28"/>` + disc(20, 10, 4.5) +
  word('Finder', 10.5, 700, 'left', 34, 1, 50, 18) + ['File', 'Edit', 'View', 'Go'].map((t, i) => word(t, 10.5, 500, 'left', [82, 113, 145, 181][i], 1, 40, 18)).join('') + word('9:41', 10.5, 560, 'center', W - 48, 1, 40, 18);
const logo = (x: number, y: number, size: number) => gradient('mac-logo', '#5cb8ff', '#1f7dfa', card(x, y, size, size, size * 0.24, 'url(#mac-logo)')) + icon('logo', x + size / 2, y + size / 2, size * 0.66);
const push = (text: string, x: number, y: number, w: number, main: boolean) =>
  card(x, y, w, 26, 6, main ? AQUA : '#fff') + (main ? '' : frame(x + 0.5, y + 0.5, w - 1, 25, 6, 1, INK, 0.14)) + word(text, 12, 540, 'center', x, y, w, 26, 1, main ? '#fff' : INK);
const alert = (title: string, buttons: string) => apple + card(176, 27, 220, 218, 12, '#000', 0.16) + card(177, 25, 218, 216, 12, '#f0eff1') + frame(177.5, 25.5, 217, 215, 12, 1, '#fff', 0.7) +
  logo(264, 38, 44) + ink(title, 13, 700, 177, 88, 218, 20, 1, 'center') +
  ink('Apple could not verify that it is', 10.5, 460, 177, 110, 218, 15, 0.85, 'center') + ink('free of malware.', 10.5, 460, 177, 124, 218, 15, 0.85, 'center') + buttons;
const blocked = alert('“Skylight” Not Opened', push('Done', 193, 168, 186, true) + push('Move to Trash', 193, 201, 186, false));
const confirm = alert('Open “Skylight”?', push('Open Anyway', 193, 168, 186, false) + push('Done', 193, 201, 186, true));

const rooms = [['#0a7aff', 'Wi-Fi'], ['#8e8e93', 'General'], ['#1c1c1e', 'Appearance'], ['#ff3b30', 'Notifications'], ['#0a7aff', 'Privacy & Security']];
const privacy = card(0, 0, W, H, 12, '#fff') + `<path d="M176 0H12Q0 0 0 12V${H - 12}Q0 ${H} 12 ${H}H176Z" fill="#e9e8ec"/>` + card(176, 0, 1, H, 0, INK, 0.1) +
  ['#ff5f57', '#febc2e', '#28c840'].map((hue, i) => disc(19 + i * 19, 19, 6, hue)).join('') +
  card(12, 38, 152, 22, 6, INK, 0.07) + ink('Search', 11, 460, 24, 38, 80, 22, 0.45) +
  rooms.map(([hue, label], i) => {
    const y = 70 + i * 34;
    const on = i === 4;
    return (on ? card(8, y, 160, 28, 6, AQUA) : '') + card(16, y + 5, 18, 18, 5, hue) + (on ? frame(16.5, y + 5.5, 17, 17, 4.5, 1, '#fff', 0.6) : '') + disc(25, y + 14, 4, '#fff', 0.95) +
      word(label, 11.5, 520, 'left', 42, y, 120, 28, 1, on ? '#fff' : INK);
  }).join('') +
  ink('Privacy & Security', 14, 680, 198, 9, 240, 22) + gone(198, 50, 170) + ink('Security', 13, 680, 198, 74, 200, 20) +
  card(196, 100, 356, 118, 9, '#f5f5f7') + frame(196.5, 100.5, 355, 117, 9, 1, INK, 0.07) + ink('Allow applications from', 12, 500, 212, 108, 200, 26) + ink('App Store & Known Developers', 10.5, 460, 382, 108, 160, 26, 0.55) +
  card(212, 138, 340, 1, 0, INK, 0.08) + ink('“Skylight” was blocked to protect your Mac.', 12, 500, 212, 146, 330, 24) + push('Open Anyway', 432, 180, 106, false);
const opened = apple + `<path d="M196 0H376V25Q376 47 354 47H218Q196 47 196 25Z" fill="#000"/>` + icon('logo', 222, 24, 17) + word('Skylight', 12, 620, 'left', 238, 14, 90, 20) + disc(354, 24, 8, '#30d158') + check(354, 24, 12);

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

  notify: { long: 5200, path: twice([530, 101], [530, 213]), clicks: [1200, 2900], page: notify, bright: true, parts: [[1300, 4900, card(512, 88, 38, 22, 0, '#fff') + slide(514, 90, true)], [3000, 4900, card(512, 200, 38, 22, 0, '#fff') + slide(514, 202, true)]] },
  pick: { long: 4400, path: once([517, 108]), clicks: [1400], page: alerts(false), parts: [[1550, 3900, card(496, 94, 42, 26, 0, ROW) + flip(498, 96, true)], [1750, 3900, hide]] },
  popup: { long: 4400, path: once([500, 164], [330, 225]), clicks: [1400], page: alerts(true) + hide, parts: [[1550, 3900, `<path d="M170 135H550V178Q550 188 540 188H180Q170 188 170 178Z" fill="#fff" fill-opacity="0.1"/>`]] },
  banner: { long: 4400, path: once([52, 150], [240, 222]), clicks: [1400], page: banners, bright: true, parts: [[1550, 3900, unticked]] },

  hash: {
    long: 5200, path: still, clicks: [],
    page: shell + line('PS> Get-FileHash SkylightSetup.exe', 46),
    parts: [[900, 4800, line('Algorithm   Hash', 84, '#97a3bf') + line('SHA256      4F9A…C21B   ← compare all of it', 108, '#4be077')]],
  },
  moreInfo: {
    long: 4400, path: once([62, 126], [320, 210]), clicks: [1400],
    page: smart + moreLink + dontRun,
    parts: [[1550, 3900, card(30, 114, 190, 52, 0, BLUE) + app + runButton]],
  },
  runAnyway: { long: 4400, path: once([376, 216], [220, 170]), clicks: [1400], page: smart + app + dontRun + runButton, parts: [[1550, 3900, frame(324, 200, 104, 32, 3, 2)]] },

  blocked: { long: 4400, path: once([356, 182]), clicks: [1400], page: blocked, bright: true, parts: [[1550, 3900, apple]] },
  anyway: { long: 4400, path: once([532, 200], [330, 232]), clicks: [1400], page: privacy, bright: true, parts: [[1550, 3900, card(432, 180, 106, 26, 6, INK, 0.12)]] },
  confirm: { long: 4400, path: once([366, 182]), clicks: [1400], page: confirm, bright: true, parts: [[1650, 3900, opened]] },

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
