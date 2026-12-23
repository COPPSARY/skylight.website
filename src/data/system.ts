/** The systems the app runs on, and which one a visitor uses. */
export const SYSTEMS = ['windows', 'mac', 'linux'] as const;
export type System = (typeof SYSTEMS)[number];
export const NAMES: Record<System, string> = { windows: 'Windows', mac: 'macOS', linux: 'Linux' };
export const NEEDS: Record<System, string> = { windows: 'Windows 11', mac: 'macOS 13 or later', linux: 'Ubuntu 22.04 or newer' };

/** Phones and anything unknown get Windows, which most desktops run. */
export function guess(agent: string, touch = 0): System {
  if (/Android|iPhone|iPad|CrOS/.test(agent)) return 'windows';
  // An iPad says it is a Mac, but no Mac has a touch screen.
  if (/Mac OS X|Macintosh/.test(agent)) return touch > 1 ? 'windows' : 'mac';
  return /Linux|X11/.test(agent) ? 'linux' : 'windows';
}
export const here = () => guess(navigator.userAgent, navigator.maxTouchPoints);
