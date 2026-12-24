# Skylight website

The website of [Skylight](https://github.com/COPPSARY/skylight), a live island for Windows, Mac and Linux.
Its menu is a working copy of the island.

Address: https://coppsary.github.io/skylight.website/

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

Every push to `main` publishes the site. It is also rebuilt once a day, so a new release of the app
appears in the changelog by itself.

The download page offers the version it was built with. To offer a new release at once, open Actions,
then the publish workflow, then "Run workflow".

Once, in the settings of this repository: Pages, then Source, then "GitHub Actions". On GitHub's free
plan the repository has to be public.

### Own domain

1. In `astro.config.mjs`, set `site` to the domain and `base` to `/`.
2. Put the domain in a file named `public/CNAME`.
3. Correct the sitemap address in `public/robots.txt`.
4. Set the domain in the Pages settings.

### Search

Google reads `robots.txt` only at the root of a domain, and `coppsary.github.io` belongs to another
repository. So hand in the sitemap yourself:

1. Open Google Search Console and add `https://coppsary.github.io/skylight.website/` as a URL prefix.
2. Verify it.
3. Under Sitemaps, submit `sitemap-index.xml`.

### What the newest release needs

The publish workflow stops, and the site stays as it was, unless the newest release of the app

- contains `SkylightSetup.exe`, `skylight-macos.dmg` and `skylight-linux-x86_64.tar.gz`
- still has the source files the site links to, listed in `src/data/source-files.json`. If one moved, correct it there.

The download page says that GitHub built the files only if GitHub's own account uploaded them all.

## Scripts

| Command | What |
|---|---|
| `npm run check` | Types |
| `npm test` | Springs, pull and priority of the island |
| `npm run e2e` | Behaviour and accessibility, in Chrome. Needs `npm run preview -- --port 4322` |
| `node scripts/contrast.mjs` | Measures every text against the sky behind it |
| `node scripts/speed.mjs` | Lighthouse. Run it alone, on the same preview |
| `npm run releases` | Saves the app's releases for the changelog |
| `npm run og` | Makes the share images. Needs `npm run dev` |
| `node scripts/icons.mjs <path to icons.rs>` | Takes the icons from the app's code |

## Not affiliated

Skylight is made by COPPSARY and is not affiliated with Anthropic, OpenAI, Google, Discord, Telegram, Microsoft, Apple or Canonical.
The font is Inter, under the SIL Open Font License (`public/fonts/inter-license.txt`).
