/** The setup tutorials. The Discord steps follow the app's own guide, in
 *  crates/skylight/src/guide.rs. If they change there, change them here. */
import { FILES, VERSION, path } from './site';
import type { ScreenName } from '../components/screens';

export interface Copy { label: string; value: string }
export interface Step { title: string; text: string; screen: ScreenName; says: string; copy?: Copy[] }
export interface Note { title: string; text: string; copy?: Copy[] }
export interface Tutorial {
  slug: string;
  /** Short name, for links and the breadcrumb. */
  name: string;
  about: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  steps: Step[];
  notes: Note[];
  more: { text: string; to: string };
}

const folder = FILES.linux.name.replace('.tar.gz', '');
const sum = (what: string, sha: string) => (sha ? [{ label: `SHA-256 of version ${VERSION}, which it must show`, value: what === 'windows' ? sha.toUpperCase() : sha }] : []);

export const TUTORIALS: Tutorial[] = [
  {
    slug: 'discord',
    name: 'Connect Discord',
    about: 'See who is talking, and mute or deafen from the island.',
    title: 'Connect Discord to Skylight, step by step',
    description: 'Make your own Discord app in four short steps, with moving drawings of where to click, and see who is talking on the Skylight island.',
    heading: 'Connect Discord',
    intro: 'Discord gives apps it has not approved to their testers only. If it does not let you in, press "Set up" on the island, or follow these steps. It takes a few minutes, once, and is free. You need the desktop app of Discord, not the one in a browser.',
    steps: [
      {
        title: 'Make a Discord app',
        text: 'Open the developer site. Click New Application, type any name, tick the box, then click Create.',
        screen: 'make',
        says: 'A pointer clicks New Application, types a name, ticks the box and clicks Create.',
        copy: [{ label: 'The developer site', value: 'https://discord.com/developers/applications' }, { label: 'A name, or any you like', value: 'My island' }],
      },
      {
        title: 'Copy its ID',
        text: 'On the page of your new app, find Application ID and click Copy. Then go back to the settings of Skylight and click "Paste the ID".',
        screen: 'copy',
        says: 'A pointer clicks Copy under Application ID.',
      },
      {
        title: 'Change two settings',
        text: 'On the OAuth2 page, turn on Public Client. Click Add Redirect and paste the address below. Then click Save Changes.',
        screen: 'allow',
        says: 'A pointer turns on Public Client, adds the redirect address and clicks Save Changes.',
        copy: [{ label: 'Redirect address, the same for everyone', value: 'http://127.0.0.1' }],
      },
      {
        title: 'Connect Discord',
        text: 'Click "Connect Discord" in Skylight. Discord asks if this is all right. Click Authorize there, and you are done.',
        screen: 'approve',
        says: 'A pointer clicks Authorize in Discord.',
      },
    ],
    notes: [
      { title: 'It still does not let you in', text: 'The app belongs to your account, so you should be let in as it is. If you are not, add yourself under App Testers on the developer site.' },
      { title: 'What Discord tells Skylight', text: 'Who is in your channel and who is talking. It is never saved, and Skylight does not hear or record the call.' },
    ],
    more: { text: 'What stays on your computer', to: path('/privacy/') },
  },
  {
    slug: 'telegram',
    name: 'Telegram alerts',
    about: 'See who wrote to you, never what they wrote.',
    title: 'Show Telegram messages on the Skylight island',
    description: 'Set up Telegram alerts in Skylight on Windows: turn on notifications, pick Telegram under Alerts, and hide the Windows pop-up banner.',
    heading: 'Telegram on the island',
    intro: 'The island shows the photo, the name and "Sent a message", never the text. It reads what Telegram hands to Windows, so notifications have to stay on, without their pop-up. There is nothing to copy or sign in to.',
    steps: [
      {
        title: 'Let Telegram notify Windows',
        text: 'In the notification settings of Telegram, turn on "Desktop notifications" and "Use Windows notifications".',
        screen: 'notify',
        says: 'A pointer turns on Desktop notifications and Use Windows notifications in Telegram.',
      },
      {
        title: 'Turn Telegram on in Skylight',
        text: 'Open the settings of Skylight, then Alerts, and turn Telegram on. It is listed there after it has notified you once.',
        screen: 'pick',
        says: 'A pointer turns on Telegram under Alerts in the settings of Skylight.',
      },
      {
        title: 'Press "Hide the Telegram pop-up"',
        text: 'It is below the switch, and opens the notification settings of Windows.',
        screen: 'popup',
        says: 'A pointer clicks Hide the Telegram pop-up.',
      },
      {
        title: 'Turn off the banner only',
        text: 'Click Telegram there. Turn off "Show notification banners", and leave "Show notifications in notification center" on.',
        screen: 'banner',
        says: 'A pointer unticks Show notification banners, and leaves the notification center ticked.',
      },
    ],
    notes: [
      { title: 'On Linux', text: 'Turn Telegram on under Alerts. Skylight shows the name without a photo, and your desktop decides whether it shows a pop-up.' },
      { title: 'On a Mac', text: 'Not possible. macOS does not let an app read the notifications of another.' },
    ],
    more: { text: 'What stays on your computer', to: path('/privacy/') },
  },
  {
    slug: 'windows-warning',
    name: 'Windows warning',
    about: 'What to click at "Windows protected your PC".',
    title: '"Windows protected your PC": installing Skylight',
    description: 'Windows may warn you about Skylight because it is not signed. Check the file first, then choose More info and Run anyway, shown step by step.',
    heading: 'Windows protected your PC',
    intro: 'Windows may show this blue window for programs without a paid signature, and Skylight does not have one. It does not mean that something was found. If you are in doubt, do not install it.',
    steps: [
      {
        title: 'Check the file first',
        text: 'Open PowerShell in the folder of the download and run this. What it prints must be the same as the code below it.',
        screen: 'hash',
        says: 'PowerShell prints the code of the downloaded file.',
        copy: [{ label: 'Command for PowerShell', value: `Get-FileHash ${FILES.windows.name}` }, ...sum('windows', FILES.windows.sha256)],
      },
      {
        title: 'Choose "More info"',
        text: `Open ${FILES.windows.name}. In the blue window, click the words "More info".`,
        screen: 'moreInfo',
        says: 'A pointer clicks More info in the Windows protected your PC window.',
      },
      {
        title: 'Choose "Run anyway"',
        text: 'A button appears at the bottom. Click "Run anyway", and the setup opens.',
        screen: 'runAnyway',
        says: 'A pointer clicks Run anyway.',
      },
    ],
    notes: [
      { title: 'An antivirus alert is different', text: 'Microsoft Defender has flagged test builds as Persistence.A!ml, a guess about a new, unsigned program that starts with Windows. Leave your antivirus on. If the file does not match the code, delete it. If it matches and is still flagged, you can ask Microsoft to look at it.' },
    ],
    more: { text: 'More about these warnings', to: path('/download/#warning') },
  },
  {
    slug: 'mac-warning',
    name: 'macOS warning',
    about: 'What to click when macOS will not open it.',
    title: 'macOS will not open Skylight: use Open Anyway',
    description: 'macOS stops Skylight the first time because Apple has not checked it. See where to find Open Anyway in Privacy & Security, step by step.',
    heading: 'macOS stops it once',
    intro: 'Apple checks apps for developers who pay for that, and Skylight is not one of them. It does not mean that something was found. The words on your Mac may differ a little with its version.',
    steps: [
      {
        title: 'Try to open it, then click "Done"',
        text: 'Drag Skylight onto Applications and open it there. macOS says it cannot check the app. Click "Done", not "Move to Trash".',
        screen: 'blocked',
        says: 'A pointer clicks Done in the warning of macOS.',
      },
      {
        title: 'Click "Open Anyway"',
        text: 'Open System Settings, then Privacy & Security, and scroll down to Security. The button is there for about an hour after you tried to open the app.',
        screen: 'anyway',
        says: 'A pointer clicks Open Anyway under Privacy and Security in System Settings.',
      },
      {
        title: 'Confirm',
        text: 'macOS asks once more. Confirm that you want to open it, and enter your password if asked. After that it opens as any app does.',
        screen: 'confirm',
        says: 'A pointer confirms that the app may open.',
      },
    ],
    notes: [
      { title: 'Check the file first, if you like', text: 'Run this in Terminal, in the folder of the download.', copy: [{ label: 'Command for Terminal', value: `shasum -a 256 ${FILES.mac.name}` }, ...sum('mac', FILES.mac.sha256)] },
      { title: '"Open Anyway" is not there', text: 'Try to open the app again, then look once more. A Mac managed by a company or school may not offer it.' },
    ],
    more: { text: 'More about installing on a Mac', to: path('/download/#mac') },
  },
  {
    slug: 'linux-install',
    name: 'Install on Linux',
    about: 'Unpack, install, and fix what the installer names.',
    title: 'Install Skylight on Linux, step by step',
    description: 'Install Skylight on Ubuntu without root: unpack, run install.sh and add missing programs. With fixes for GLIBC_2.35 and a missing sky command.',
    heading: 'Install on Linux',
    intro: 'Linux shows no signing warning. It installs for your user only, so the install script needs no root. It is made for Ubuntu 22.04 or newer with GNOME or KDE Plasma.',
    steps: [
      {
        title: 'Unpack and install',
        text: 'Run these two lines in a terminal, in the folder of the download.',
        screen: 'unpack',
        says: 'A terminal unpacks the download and runs the install script.',
        copy: [{ label: 'Unpack', value: `tar -xzf ${FILES.linux.name}` }, { label: 'Install', value: `./${folder}/install.sh` }],
      },
      {
        title: 'Add what the installer names',
        text: 'These are optional, and the rest works without them. This line needs your password, as it installs system packages.',
        screen: 'packages',
        says: 'A terminal installs the missing packages.',
        copy: [{ label: 'On Ubuntu', value: 'sudo apt install pipewire-bin wireplumber libglib2.0-bin zenity' }],
      },
      {
        title: 'Look up',
        text: 'The island is at the top of your screen. Rest the pointer on it, and it opens.',
        screen: 'look',
        says: 'A pointer rests on the island at the top of the screen, and it opens.',
      },
    ],
    notes: [
      { title: 'Check the file first, if you like', text: 'Run this in the folder of the download.', copy: [{ label: 'Command', value: `sha256sum ${FILES.linux.name}` }, ...sum('linux', FILES.linux.sha256)] },
      { title: 'GLIBC_2.35 not found', text: 'Your system is older than the download. You can build Skylight from its source instead.' },
      { title: 'sky is not found', text: 'Sign out and in again, or add ~/.local/bin to your PATH.' },
    ],
    more: { text: 'What Linux keeps from it', to: path('/download/#linux') },
  },
];
