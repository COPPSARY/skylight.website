export const HANDS = [
  ['Hover', 'Open it. Move away to close'],
  ['Two fingers up, or wheel up, while over it', 'Close it. Again hides it'],
  ['Touch the top edge of the screen where it was', 'Bring it back'],
  ['Scroll sideways, or drag it, while it is open', 'Switch between cards'],
  ['Click the song title', 'Go to the app that is playing'],
  ['Click the memory card', 'Open the task manager of your system'],
  ['Click the gear beside the open island, or open the app again', 'Open all settings'],
  ['Right-click', 'Quick settings, all settings, and quit'],
] as const;

export const KEYS = [
  [['Ctrl', 'Alt', 'I'], 'Open or close the island'],
  [['Ctrl', 'Alt', 'M'], 'Show the next player'],
  [['Ctrl', 'Alt', 'P'], 'Play or pause'],
] as const;

export const QUESTIONS = [
  ['Which systems does it run on?', 'Windows 11, macOS 13 or later on Apple silicon and Intel, and Ubuntu 22.04 or newer with GNOME or KDE Plasma. KDE was tried with version 5.27, and Plasma 6 not yet. Windows 10 is not supported.'],
  ['Is it the same on all three?', 'It is built from the same code, and looks and works the same. Each system allows a little more or less, such as notifications, which macOS keeps to itself. The Features page has a table of what differs.'],
  ['Which music apps work?', 'Any app that tells your system what it is playing, which most players and browsers do. If a browser and a music app both play, the music app wins, unless you made the browser your favourite. A Mac names only one player at a time.'],
  ['Why did the island disappear?', 'On Windows it hides while a window sits where it is, such as a maximized browser. On Linux it does the same with GNOME 45 or newer and with KDE Plasma, and on a Mac this is off at first. Rest the pointer on the middle of the top edge for a moment, or press the shortcut. You can change it under Island in the settings.'],
  ['Why is it missing from my screenshots?', 'A setting under General hides it from screenshots and screen sharing, on Windows and Mac. On older versions of Windows 11 a glass theme does so too, because glass would see itself otherwise. Choose a plain colour there and it shows up again.'],
  ['Are plugins safe?', 'A plugin is a program made by someone else and can do all that you can, such as read your files and use the internet. Skylight does not limit it. So each one is off until you turn it on, and the switch shows the command it runs. Only use those from people you trust.'],
  ['How do I see who wrote to me on Telegram?', 'On Windows, turn on "Desktop notifications" and "Use Windows notifications" in Telegram, then turn Telegram on under Alerts in the settings of the island. "Hide the pop-up" below it leads to where you turn off the banner of Windows. Linux shows the name without a photo, and macOS does not allow it.', 'telegram'],
  ['Discord does not let me in. What now?', 'Discord opens apps it has not approved to their testers only. Press "Set up" on the island. A guide with moving drawings shows how to make your own Discord app, which is free and takes a few minutes, once.', 'discord'],
  ['My song has no lyrics. Why?', 'Lyrics come from an online service, and not every song has a synced version there. Skylight also looks for the same song under a longer title or with a slightly different length. When there is one, a speech bubble appears beside the title.'],
  ['On my Mac, the music card stays empty.', 'Apple offers no public way to see what another app is playing, so Skylight uses a private part of macOS. A later macOS may close it. If that happens to you, please report it on GitHub.'],
  ['Mute is on, but my call says I am unmuted.', 'The mute button turns off the microphone itself, and the calling app does not know about it. It is turned on again when the call ends.'],
  ['Does it slow down my computer?', 'On Windows it uses about 5 MB of memory at rest, and 10 to 20 MB while you use it. On a Mac it is about 10 to 20 MB, and 4 MB more while there is a song to show.'],
  ['My system or antivirus warns me. What now?', 'Leave the antivirus on. Skylight is new and not signed, so Windows may warn you, and macOS stops it the first time. The download page explains each warning and how to check your file. If you are in doubt, do not install it.'],
  ['How do I update or remove it?', 'The download page has the steps for your system. Your settings stay when you update. Your version is shown in the settings of the island, under General.'],
  ['Is it free?', 'Yes, and open source under the MIT license. All of its code is on GitHub, so you can read what it does, change it, or help.'],
] as const;
