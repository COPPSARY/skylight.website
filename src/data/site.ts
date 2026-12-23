import releases from './releases.json';

export const REPO = 'https://github.com/COPPSARY/skylight';
export const RELEASES = `${REPO}/releases`;
/** Where anyone can ask Microsoft to look at a file. */
export const CHECK = 'https://www.microsoft.com/wdsi/filesubmission';
export const ISSUES = `${REPO}/issues`;
export const LATEST = releases[0];
/** The file itself. Only the download page links to it, so people read about
 *  it first. It is the version shown, so the checksum beside it always fits. */
export const DOWNLOAD = `${REPO}/releases/download/${LATEST.tag}/${LATEST.file}`;
export const VERSION = LATEST.tag.replace(/^v/, '');
/** A file of the app's source, as it was in the version shown. */
export const source = (file: string) => `${REPO}/blob/${LATEST.tag}/${file}`;
export const SIZE = `${(LATEST.size / 1e6).toFixed(1)} MB`;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Address of a page on this site: path('/guide/'). */
export const path = (to: string) => base + to;

export const PAGES = [
  { to: '/', name: 'Home', note: 'Start here', icon: 'logo' },
  { to: '/features/', name: 'Features', note: 'Everything it does', icon: 'island' },
  { to: '/ai/', name: 'AI', note: 'Limits and replies', icon: 'prompt' },
  { to: '/themes/', name: 'Themes', note: 'Dress the island', icon: 'drop' },
  { to: '/guide/', name: 'Guide', note: 'Gestures and keys', icon: 'keyboard' },
  { to: '/download/', name: 'Download', note: 'Get it running', icon: 'bolt' },
] as const;

export const MORE = [
  { name: 'Armourless', note: 'A lighter Armoury Crate', to: 'https://armourless.vercel.app' },
  { name: 'Motify', note: 'Animated ads and explainers', to: 'https://app.motify.video' },
  { name: 'Subshell', note: 'A home for AI coding agents', to: 'https://coppsary.github.io/subshell/' },
] as const;
