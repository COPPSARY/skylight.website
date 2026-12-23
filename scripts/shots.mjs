// Pictures of the site for looking at. Example:
//   node scripts/shots.mjs / --sizes 1440x900,390x844 --at top,#music,#ai
// Sizes run side by side in one browser. Pictures land in .shots/.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const option = (name, or) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : or);
const pages = args.filter((a, i) => a.startsWith('/') && !args[i - 1]?.startsWith('--')).map((p) => p);
const base = option('base', 'http://localhost:4321/skylight.website');
const sizes = option('sizes', '1440x900').split(',').map((s) => s.split('x').map(Number));
const spots = option('at', 'top').split(',');
const pause = Number(option('wait', 1500));
mkdirSync('.shots', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const jobs = pages.flatMap((page) => sizes.map((size) => [page, size]));
async function work() {
  for (let job; (job = jobs.shift()); ) {
    const [page, [width, height]] = job;
    const tab = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600, reducedMotion: args.includes('--calm') ? 'reduce' : 'no-preference' });
    tab.on('console', (m) => m.type() === 'error' && console.log('ERROR', page, m.text()));
    tab.on('pageerror', (e) => console.log('ERROR', page, e.message));
    await tab.addInitScript(() => sessionStorage.setItem('seen', '1'));
    await tab.goto(base + page, { waitUntil: 'load' });
    await tab.waitForTimeout(700);
    for (const spot of spots) {
      if (spot === 'end') await tab.evaluate(() => scrollTo(0, 1e6));
      else if (spot !== 'top') {
        const [q, more = '0.45'] = spot.split('@');
        await tab.evaluate(([q, more]) => {
          const box = document.querySelector(q).getBoundingClientRect();
          scrollTo(0, box.top + scrollY + Math.max(0, box.height - innerHeight) * more);
        }, [q, Number(more)]);
      }
      await tab.waitForTimeout(spot === 'top' ? 600 : pause);
      const name = `${page.replace(/\W/g, '') || 'home'}-${width}-${spot.replace(/\W/g, '')}.png`;
      await tab.screenshot({ path: `.shots/${name}` });
      console.log(name);
    }
    await tab.close();
  }
}
await Promise.all([work(), work(), work()]);
await browser.close();
