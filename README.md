# Skylight website

The website of [Skylight](https://github.com/COPPSARY/skylight), a dynamic island for Windows, Mac and Linux.
Its menu is a working copy of the island.

Address: https://coppsary.github.io/skylight.website/

<a href="https://www.producthunt.com/products/skylight-5?embed=true&utm_source=badge-top-post-badge&utm_medium=badge&utm_campaign=badge-skylight-5"><img src="https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1379889&theme=neutral&period=daily" alt="Skylight, #3 Product of the Day on Product Hunt" width="250" height="54"></a>

## Run it

Needs Node 24.

```
npm install
npm run dev        # http://localhost:4321/skylight.website/
npm run build      # writes the finished site to dist
npm run preview    # serves dist
```

## Where things are

| Folder | What |
|---|---|
| `src/pages` | One file per page |
| `src/data` | Features, guide, tutorials, and a saved copy of the releases |
| `src/components/screens.ts` | The moving drawings of the tutorials. The Discord ones follow the app's `views/guide.rs` |
| `src/island` | The island: springs, pull, themes, cards, songs |
| `src/sky` | The sky and its times of day |
| `src/scenes` | What the home page and the theme studio do |

Springs, pull, themes and icons follow the app's own code. If they change there, change them here.

## Publish

Every push to `main` publishes the site, after the tests passed. Pull requests are only tested, once as they are
and once with a made-up release whose notes are as careless as they can be (`scripts/odd.mjs`).

The tests that take long run once for each state of the code. If the pull request or an earlier run passed with
exactly the same files, publishing only tests what a release can change: the downloads, the links, the changelog,
its feed, and that nothing is wider than a phone.

Publishing or changing a release of the app publishes the site too, a few minutes later. The changelog, its feed,
the download page and "New in" on the home page then show it. The app's repository starts this with its
`website.yml`, which needs a token in the secret `WEBSITE_TOKEN` there. The site is also rebuilt once a day,
in case that did not work. To start it yourself, open Actions, then the publish workflow, then "Run workflow".

Two issues open by themselves:

- **The website could not be published:** the run it links to says why. It closes when publishing works again.
- **Describe Skylight ... on the pages written by hand:** features, themes and guide do not follow a release by
  themselves. The issue lists what is new. When done, set the version in `src/data/covered.json`.

Once, in the settings of this repository: Pages, then Source, then "GitHub Actions". On GitHub's free
plan the repository has to be public.

### Own domain

1. In `astro.config.mjs`, set `site` to the domain and `base` to `/`.
2. Put the domain in a file named `public/CNAME`.
3. Set the domain in the Pages settings.

### Search

Google reads `robots.txt` only at the root of a domain, and `coppsary.github.io` belongs to another
repository. So hand in the sitemap yourself:

1. Open Google Search Console and add `https://coppsary.github.io/skylight.website/` as a URL prefix.
2. Verify it.
3. Under Sitemaps, submit `sitemap-index.xml`.

### What the newest release needs

The publish workflow stops, and the site stays as it was, unless the newest release of the app

- can be read from GitHub
- contains `SkylightSetup.exe`, `skylight-macos.dmg` and `skylight-linux-x86_64.tar.gz`
- still has the source files the site links to, listed in `src/data/source-files.json`. One that only moved
  is found by its name, and the run says so. Then correct it there.

The download page says that GitHub built the files only if GitHub's own account uploaded them all.

## Scripts

| Command | What |
|---|---|
| `npm run check` | Types |
| `npm test` | Springs, pull and priority of the island, and reading release notes |
| `npm run e2e` | Behaviour and accessibility, in Chrome. Needs `npm run preview -- --port 4322` |
| `npm run e2e -- --quick` | Only what a release of the app can change |
| `node scripts/odd.mjs` | Puts a made-up release with careless notes on top, to try. `git checkout src/data/releases.json` takes it away |
| `node scripts/tested.mjs` | Says if this code passed all tests before |
| `node scripts/contrast.mjs` | Measures every text against the sky behind it |
| `node scripts/speed.mjs` | Lighthouse. Run it alone, on the same preview |
| `npm run releases` | Saves the app's releases for the changelog |
| `node scripts/remind.mjs --dry-run` | Shows the issue about pages written by hand, without opening it |
| `node scripts/live.mjs <address>` | Checks that every page of the published site is there |
| `npm run og` | Makes the share images. Needs `npm run dev` |
| `node scripts/icons.mjs <path to icons.rs>` | Takes the icons from the app's code |

## Not affiliated

Skylight is made by COPPSARY and is not affiliated with Anthropic, OpenAI, Google, Discord, Telegram, Microsoft, Apple or Canonical.
The font is Inter, under the SIL Open Font License (`public/fonts/inter-license.txt`).
