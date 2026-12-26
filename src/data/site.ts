import releases from './releases.json';
import files from './source-files.json';
import { SYSTEMS, type System } from './system';

export const REPO = 'https://github.com/COPPSARY/skylight';
export const RELEASES = `${REPO}/releases`;
/** Where anyone can ask Microsoft to look at a file. */
export const CHECK = 'https://www.microsoft.com/wdsi/filesubmission';
export const ISSUES = `${REPO}/issues`;
export const SPONSOR = 'https://github.com/sponsors/COPPSARY';
/** Where questions about privacy, the terms and money go. */
export const CONTACT = 'coppsary@gmail.com';
/** The source of this website, where every earlier wording of its pages is. */
export const SITE_REPO = 'https://github.com/COPPSARY/skylight.website';
/** The launch, and Product Hunt's own badge for the place it took that day. */
export const PRODUCT_HUNT = {
  place: '#3 Product of the Day',
  to: 'https://www.producthunt.com/products/skylight-5?embed=true&utm_source=badge-top-post-badge&utm_medium=badge&utm_campaign=badge-skylight-5',
  badge: 'https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1379889&theme=neutral&period=daily',
};
export interface File { name: string; size: number; sha256: string }
export interface Release { tag: string; name: string; date: string; url: string; body: string; files: Partial<Record<System, File>>; built: boolean }
export const RELEASE_LIST = releases as Release[];
export const LATEST = RELEASE_LIST[0];
export const VERSION = LATEST.tag.replace(/^v/, '');
/** The first version with the special themes. Until it is out, the site says
 *  nothing about them, unless it is built with NEXT=1 to look at that. */
export const KITS_SINCE = '0.8.3';
export const HAS_KITS = !!process.env.NEXT || VERSION.localeCompare(KITS_SINCE, 'en', { numeric: true }) >= 0;
/** The first version that can browse and install plugins. The same goes for it. */
export const STORE_SINCE = '0.8.9';
export const HAS_STORE = !!process.env.NEXT || VERSION.localeCompare(STORE_SINCE, 'en', { numeric: true }) >= 0;
/** The public list of plugins. */
export const PLUGINS = 'https://github.com/COPPSARY/skylight-plugins';
/** The files themselves. Only the download page links to them, so people read
 *  about them first. They are of the version shown, so the checksums always fit. */
export const FILES = Object.fromEntries(SYSTEMS.map((s) => {
  const f = LATEST.files[s]!;
  return [s, { ...f, url: `${REPO}/releases/download/${LATEST.tag}/${f.name}`, mb: `${(f.size / 1e6).toFixed(1)} MB` }];
})) as Record<System, File & { url: string; mb: string }>;
const sizes = SYSTEMS.map((s) => LATEST.files[s]!.size / 1e6);
/** Smallest to largest, such as "3 to 4 MB". */
export const SIZES = `${Math.round(Math.min(...sizes))} to ${Math.round(Math.max(...sizes))} MB`;
/** A file of the app's source, as it was in the version shown. */
export const source = (name: keyof typeof files) => `${REPO}/blob/${LATEST.tag}/${files[name]}`;
/** Where GitHub's machines build the downloads, for anyone to look at. */
export const BUILDS = `${REPO}/actions/workflows/downloads.yml`;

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
  { name: 'Skylight Control', note: 'One small panel for your laptop', to: 'https://coppsary.github.io/skylight-control.website/' },
  { name: 'Motify', note: 'Animated ads and explainers', to: 'https://app.motify.video' },
  { name: 'Subshell', note: 'A home for AI coding agents', to: 'https://coppsary.github.io/subshell/' },
] as const;
