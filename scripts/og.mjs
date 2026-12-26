// Makes the pictures shown when a page is shared, and the icon for phones.
// Needs the site running: npm run dev, then npm run og
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = 'http://localhost:4321/skylight.website';
const logo = readFileSync('public/logo.svg', 'utf8');
const pages = {
  home: ['/', 'Skylight', 'A dynamic island for Windows, Mac and Linux', 'focus'],
  features: ['/features/', 'All in one<br>small bar', 'Skylight for Windows, Mac and Linux', 'music'],
  ai: ['/ai/', 'Know<br>your limits', 'Claude Code, Codex and Antigravity', 'ai'],
  themes: ['/themes/', 'Dress<br>the island', 'Skylight for Windows, Mac and Linux', 'music'],
  plugins: ['/plugins/', 'Add a card<br>of your own', 'Plugins for Skylight', 'menu'],
  guide: ['/guide/', 'Hover. Swipe.<br>Push it away.', 'Skylight for Windows, Mac and Linux', 'focus'],
  download: ['/download/', 'Open<br>the window', 'Skylight for Windows, Mac and Linux', 'menu'],
  privacy: ['/privacy/', 'What stays,<br>what leaves', 'Skylight for Windows, Mac and Linux', 'memory'],
  terms: ['/terms/', 'Terms and<br>conditions', 'Skylight for Windows, Mac and Linux', 'focus'],
  refunds: ['/refunds/', 'Money<br>back', 'Skylight for Windows, Mac and Linux', 'focus'],
  changelog: ['/changelog/', 'What changed,<br>and when', 'Skylight for Windows, Mac and Linux', 'focus'],
  'discord': ['/guide/discord/', 'Connect<br>Discord', 'Skylight, step by step', 'focus'],
  'telegram': ['/guide/telegram/', 'Telegram on<br>the island', 'Skylight, step by step', 'focus'],
  'windows-warning': ['/guide/windows-warning/', 'Windows<br>warns you', 'Skylight, step by step', 'menu'],
  'mac-warning': ['/guide/mac-warning/', 'macOS<br>stops it', 'Skylight, step by step', 'menu'],
  'linux-install': ['/guide/linux-install/', 'Install<br>on Linux', 'Skylight, step by step', 'menu'],
};
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(Object.entries(pages).map(async ([name, [path, title, under, card]]) => {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await tab.addInitScript(() => sessionStorage.setItem('seen', '1'));
  await tab.goto(base + path);
  await tab.waitForTimeout(600);
  await tab.evaluate(([title, under, card, big]) => {
    document.querySelector('footer').remove();
    document.querySelector('main').innerHTML =
      `<div style="position:fixed;left:64px;bottom:52px"><div style="font-size:${big ? 290 : 112}px;font-weight:660;letter-spacing:-.055em;line-height:.9">${title}</div><div style="font-size:34px;font-weight:600;letter-spacing:-.02em;margin-top:${big ? 34 : 24}px">${under}</div></div>`;
    document.querySelector('.pill').click();
    if (card !== 'menu') document.querySelector(`[data-go=${card}]`).click();
    document.activeElement?.blur();
  }, [title, under, card, name === 'home']);
  await tab.waitForTimeout(1500);
  await tab.screenshot({ path: `public/og/${name}.png` });
  await tab.close();
}));
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.setContent(`<style>*{margin:0}svg{display:block;width:180px;height:180px}</style>${logo.replace('rx="22"', 'rx="0"').replace('x="2" y="2" width="92" height="92"', 'x="0" y="0" width="96" height="96"')}`);
await icon.screenshot({ path: 'public/icon-180.png' });
await browser.close();
