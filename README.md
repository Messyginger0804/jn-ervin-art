# J.N. Ervin Elementary Art

Unofficial fan site for the jnervin art YouTube channel: a static Astro site that lists school programs, performances and art lessons and links back to the channel.

## Requirements

- Node 24 or newer (`.nvmrc` is `24`; `package.json` `engines` is `>=24`).
- Install dependencies with `npm ci`.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the Astro dev server (`astro dev`). |
| `npm run build` | Build the static site into `dist/` (`astro build`). |
| `npm run preview` | Serve the built site locally (`astro preview`). |
| `npm run check` | Type and template checks (`astro check`). |
| `npm test` | Run the Vitest suite in `tests/` (`vitest run`). |
| `npm run refresh` | Add new channel videos to `src/data/videos.json` (see below). |

## Updating videos

`npm run refresh` fetches the channel's public YouTube RSS feed, so it needs network access but no API key. It compares feed entries to the ids already in `src/data/videos.json` and appends only new ones, then rewrites that file. Each new entry gets `kind: "video"`, `category: "other"`, `durationText: null`, `event: null`, `publishedISO` from the feed and `year` taken from the published date. Nothing is written if there are no new videos. The feed only lists the channel's most recent uploads, so older videos have to be added to `src/data/videos.json` by hand.

After refreshing, curate the new entries by hand in `src/data/videos.json`: set `category`, `event` and `year`, and optionally add `displayTitle` and `durationText`. A short needs both `kind: "short"` and `category: "short"`; `npm test` fails if only one of them is set.

Fields (validated with zod in `src/data/schema.ts`; a malformed record fails the build):

- `id`: 11-character YouTube id.
- `title`: required; `displayTitle`: optional override.
- `kind`: `video` or `short`.
- `category`: `performance`, `lesson`, `short` or `other`.
- `publishedISO`, `durationText`, `event`, `year`: nullable.

Playlists live in `src/data/playlists.json` as `id`, `title` and `videoCount` (a text label such as "18 videos"). They are edited by hand; `refresh` does not touch them.

## Project layout

- `src/pages/`: site pages (`index.astro`).
- `src/components/`: Astro components (hero, video card, short, side ad).
- `src/layouts/`: base layout.
- `src/data/`: `videos.json`, `playlists.json` and the zod schema.
- `src/lib/`: video loading, sorting and grouping (`videos.ts`) and UTM link helper (`utm.ts`).
- `src/scripts/`: client-side scripts (ad, hero WebGL, motion).
- `src/config.ts`: site title, description, channel URLs, promo and disclaimer text.
- `scripts/`: Node maintenance scripts (`refresh.mjs`).
- `tests/`: Vitest tests.

## Deployment

`.github/workflows/deploy.yml` runs on push to `main` (and manually via `workflow_dispatch`). The build job:

1. Checks out the repo.
2. Sets up Node from `.nvmrc` with npm caching.
3. `npm ci`
4. `npm test`
5. `npm run check`
6. `npm run build`
7. Uploads `dist/` as the Pages artifact.

The deploy job then publishes the artifact to GitHub Pages. A failing test, check or build blocks the deploy. The custom domain is `jag-art.dfwsc.com` (`public/CNAME`, also set as `site` in `astro.config.mjs`).

## Disclaimer

Unofficial fan site, not affiliated with Dallas ISD or J.N. Ervin Elementary. All videos belong to the jnervin art YouTube channel.
