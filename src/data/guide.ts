export const HANDS = [
  ['Hover', 'Open it. Move away to close'],
  ['Two fingers up, or wheel up, while over it', 'Close it. Again hides it'],
  ['Touch the top edge of the screen where it was', 'Bring it back'],
  ['Scroll sideways, or drag it, while it is open', 'Switch between cards'],
  ['Click the song title', 'Go to the app that is playing'],
  ['Click the gear beside the open island', 'Open all settings'],
  ['Right-click', 'Quick settings, the focus timer, and quit'],
] as const;

export const KEYS = [
  [['Ctrl', 'Alt', 'I'], 'Open or close the island'],
  [['Ctrl', 'Alt', 'M'], 'Show the next player'],
  [['Ctrl', 'Alt', 'P'], 'Play or pause'],
] as const;

export const QUESTIONS = [
  ['Does it run on Windows 10?', 'It is made for Windows 11. Other versions are not supported.'],
  ['Is there a version for Linux?', 'One for Ubuntu is coming soon. There is no date yet.'],
  ['Which music apps work?', 'Any app that tells Windows what it is playing, which most players and browsers do. If a browser and a music app both play, the music app wins, unless you made the browser your favourite.'],
  ['Why did the island disappear?', 'It hides while a window sits where it is, such as a maximized browser. Rest the pointer on the middle of the top edge for a moment, or press Ctrl+Alt+I. You can turn this off under Island in the settings.'],
  ['Why is it missing from my screenshots?', 'A glass theme is on. Glass has to look at the screen behind it, and would see itself otherwise. Choose a plain colour and it shows up again.'],
  ['My song has no lyrics. Why?', 'Lyrics come from an online service, and not every song has a synced version there. Skylight also looks for the same song under a longer title or with a slightly different length. When there is one, a speech bubble appears beside the title.'],
  ['Mute is on, but my call says I am unmuted.', 'The mute button turns off the microphone itself, and the calling app does not know about it. It is turned on again when the call ends.'],
  ['Does it slow down my PC?', 'It uses about 5 MB of memory at rest, and 10 to 20 MB while you use it. Windows itself draws the movement, so the island has little to do while nothing changes.'],
  ['My antivirus flags it. What now?', 'Leave the antivirus on. Skylight is new, not signed, and starts with Windows, which can look suspicious to a scanner. The download page explains how to check your file and report the alert. If you are in doubt, do not install it.'],
  ['How do I update or remove it?', 'To update, open the newer setup. Your settings stay. To remove it, use Installed apps in the Windows settings. Your version is shown in the settings of the island, under General.'],
  ['Is it free?', 'Yes. All of its source code is on GitHub, so you can read what it does.'],
] as const;
