# CLAUDE.md — zees-games (website)

Zee's Games' public site (zeesgames.com): a static Astro + React + Tailwind 4 site for Christian's open source Godot games, which run on The Modding Community (TMC). A separate brand from TMC: it does **not** use `@modcommunity/shared` or TMC's theme. GitHub: `zees-games/website`.

## Layout

| Path | What |
| --- | --- |
| `src/pages/[...lang]/{index,goals/index,inspirations/index,servers/index,[game]/index,[game]/maps,[app]/s/[server]}.astro`, `404.astro` | Every route, built once per locale (`lang` is undefined for English, so English has no prefix) |
| `src/i18n/config.ts` | The locales (TMC's nine), their tags, `LocalePaths`, `LocalizePath` |
| `src/i18n/ui/<locale>.ts`, `src/i18n/games/<locale>.ts`, `src/i18n/controls/<locale>.ts` | Every string on the site, each game's copy, and the control labels (shared by every game), per locale; `index.ts` has `UseI18n`, `Fmt`, `Rich` |
| `src/layouts/Layout.astro`, `src/components/*` | The one layout, header, footer, game card, play buttons, server card, copy-address button, `Controls` + `Key` (keycaps), `PlayerCommands` |
| `src/styles/global.css` | The theme (`@theme` tokens from the org banner: ink/panel, cyan, amber, violet) and the few custom utilities |
| `src/lib/site.ts` | Every origin and every link into TMC and GitHub |
| `src/lib/asset.ts` | `Asset()`: cache-busted URLs for files in `public/` |
| `src/lib/umami.ts`, `src/components/UmamiAnalytics.astro` | The Umami event registry (`Ev()` for links, `track()` for scripts) and the snippet |
| `src/lib/seo.ts`, `src/pages/robots.txt.ts`, `src/pages/[...lang]/site.webmanifest.ts` | JSON-LD builders (`SiteLd`, `GameLd`, `BreadcrumbLd`) that `Layout` renders from its `jsonLd` prop; robots, and the install manifest (one per locale: `/site.webmanifest`, `/es/site.webmanifest`, ...; description, `lang`, `start_url` follow the locale, `Layout` links the page's own) |
| `scripts/gen-brand.mjs` (`npm run brand`) | Renders the icon set into `public/` and the 1200×630 share banners into `public/og/` (`site.jpg`, one per game; the four hotspot games also one per locale at `public/og/<locale>/<slug>.jpg`, with the tagline and "free, open source" line from `meta.bannerTaglines` / `meta.bannerFree`, drawn in Noto Sans / JP / SC for ru / ja / zh; `src/lib/og.ts` `GameBannerPath`) with Playwright's Chromium (`npx playwright install chromium` once) |
| `src/lib/maps.ts` | Joins `maps.json` with `originals.json` |
| `src/lib/redirects.ts`, `scripts/test-redirects.mjs` | The maps pages that moved to a game's own site, the nginx `map` generated from them at build (`dist-nginx/moved.map`), and their test |
| `src/data/games.ts` | The games' structural data (slug, repos, accent), by hand; their copy is in `src/i18n/games/` |
| `src/data/servers.ts` | Zee's servers (subdomain id, app, TMC server id, name, port), by hand from TMC's server list |
| `src/data/controls.ts` | Each game's default keys, from its in-game help screen (`*_bindings.gd` on x-tmc-dev02) |
| `src/data/maps.json`, `originals.json` | Generated map data; see Data below |
| `public/images/{games,maps,originals}` | Covers (1920×1080, rendered by the banner kit on x-tmc-dev02), in-game map shots, original-map shots (WebP) |
| `scripts/map-views.json`, `scripts/map-shot/` | Per-map camera poses matching each original's screenshot, and the renderer that re-shoots them on x-tmc-dev02 |
| `Dockerfile`, `docker-compose.yml`, `docker/`, `.env.ex` | Deployment, at the repo root like website-learn |

## Run and test

- `npm run dev`; `heavy -- npm run build` (runs `astro check`, then the static build). There is no test suite: build, then look at the pages.
- `heavy -- docker compose build` checks the image.
- `npm run test:i18n` (plain node, needs Node 22.18+ for type stripping) checks every `ui/`, `games/` and `controls/` catalogue against English: keys, array lengths, `{placeholders}`, plural forms, empty values, and values identical to English (allowlist in the script: key caps, game modes, loanwords per language), the per-locale hotspot banners in `public/og/`, and, after a build, each locale's manifest in `dist/` and its link from the home page. Run it before any catalogue change is committed.
- `npm run test:redirects` after a build checks the moved game and maps pages (map file, fallback pages, sitemap, links); give it the running image's base URL (or the live host's) to also check nginx's 301s and the 404 page. It also fails on any internal link to a page the build did not write. The owner deploys by `DEPLOY.md`; agents never deploy.

## Rules

- Every page is static and translated into all nine locales TMC supports (en es fr de ru nl ja zh pt). A string goes into `src/i18n/ui/en.ts` and the eight other catalogues in the same change; `Messages` types each catalogue against English, so a missing key fails `astro check`. Game copy likewise goes into all nine `src/i18n/games/*.ts`.
- Links into TMC carry the page's locale (`TmcHref(path, locale)` → `TMC_URL/de/...`), matching TMC's own prefix-as-needed routing.
- Markup inside a translated sentence goes through `Rich(msg, {slot: html})`, which escapes the message first; never `set:html` a raw catalogue string, and `Escape` any translated label put into the slot's HTML.
- Plurals are objects of CLDR forms (`{one, few, many, other}`), picked by `plural()`; the maps page's live count ships its forms in `data-forms`.
- Only external map packs (a game's `mapsRepo`) get maps on the site. Maps that ship inside a game repo are not listed.
- A game's `slug` is its app `url` on TMC: `/<slug>` here and `TMC_URL/<slug>` there name the same game. Never invent one; check `curl -I TMC_URL/<slug>` (an old slug answers 308 to the new one).
- A renamed game's old slug keeps working through the `rewrite` lines in `docker/nginx.conf.template` (pages in every locale, covers, share banners, map shots): renaming a slug means renaming its files in `public/`, its key in `maps.json`, `controls.ts` and all nine `src/i18n/games/*.ts`, and adding those rewrites.
- A game with its own site (a TMC hotspot: `site` in `games.ts`) lives there, never here: its game page in every locale (and under its `formerSlugs`) is a 301 to `<site>/` and its maps page a 301 to `<site>/maps`, from the map `src/lib/redirects.ts` generates; both are out of the sitemap, and the build writes them only as `MovedPage` fallbacks (noindex, canonical to the site, script and `noscript` refresh). Every link to the game goes through `GameHref` (straight to the site, with the `game_site` event via `GameSiteEv`); never link `/<slug>` or `/<slug>/maps` of a site game. Its server pages (`/<app>/s/<id>`) stay here. Every game links its Standout Servers ranking (`StandoutHref`).
- Play buttons start the game **in place**, in the page's player (`PlayWindow`, a modal `<dialog>` in `Layout`): a plain click never leaves the page or opens a tab. A play link is an `<a data-play=...>` whose href is TMC's play page (`TmcPlayHref`, `TmcServerPlayHref`), followed only without JS or on a modified click. `solo` asks `/api/play/<slug>` (`SoloApi`; nginx's proxy to TMC's hotspot API from `docker/41-solo.sh`, Vite's from `astro.config.mjs` in dev) and frames only its `frameUrl`, the game's browser build (`embed.html?solo=owner/repo`); Solo never falls back to quick play, whose server connect screen is not solo. `quick` and `server` (`ServerPlay` in `src/lib/play.ts`) frame TMC's `/embed/play` (`TmcEmbedHref`). Play links carry no Umami attributes (Umami's click handler would follow the href); `PlayWindow` tracks `play_solo` / `play_quick` / `play_server` / `play_error`.
- Framing needs this site registered on TMC as a hotspot: that gives `TMC_HOTSPOT_TOKEN` (secret, never `PUBLIC_`) and puts the origin in the `frame-ancestors` of TMC's `/embed/play` and of the browser build host. In dev, run `astro dev --port 3230`: `localhost:3230` is already allowed by both.
- A server's page is `/<app>/s/<id>`, where `id` is its subdomain under `zeesgames.com` (its address is `<id>.zeesgames.com:<port>`) and `app` its TMC app url; multi-game servers sit under `godot`. A new server is a row in `SERVERS`, with its `tmcId` from TMC (`/api/app/v1/servers/lookup?host=&port=`).
- The Controls section mirrors each game's help screen: when a game's key table changes, update `src/data/controls.ts` and add any new label to all nine `src/i18n/controls/*.ts`. Keys render through `Key.astro`, never as bare text.
- Every image in `public/` is linked through `Asset(path)` (`src/lib/asset.ts`), which appends a content hash: images are cached for a week by Cloudflare and browsers, so a changed cover or map shot only shows up under a new URL.
- Every origin is a `PUBLIC_*` var in `src/lib/site.ts` with a production default. It is inlined at build, so it can never be a secret, and changing it needs a rebuild.
- Summaries say what a game does today, taken from its README. The games are platform demos that are made for fun, and the copy keeps both; it says they were made for fun, never claims they are fun.
- Original-map screenshots are third-party: always shown with their source link, never claimed as ours, and excluded from the MIT licence (`LICENSE`).
- Analytics is Umami, configured at container start, not at build: every page carries `<!--umami-->` and nginx swaps it for the snippet when `UMAMI_SRC` and `UMAMI_WEBSITE_ID` are in `.env` (`docker/40-umami.sh` validates them and writes the `sub_filter` include). A restart applies a change; `npm run dev` and a bare `dist/` have no analytics. A new event is a name in `UMAMI_EVENTS` plus its call site (never a name nothing fires); event data are identifiers (slug, map id, repo, `place`), never translated text. Links take `{...Ev(name, data)}`; in-page behaviour calls `track()`. Every event is listed in `docs/analytics.md`; `npm run check` runs `scripts/check-events.mjs`, which fails on a link or button with no event (allow with `umami-ignore: <reason>`).
- Ads are Google AdSense through `@modcommunity/shared/ads/core`, OFF unless `PUBLIC_ADSENSE_CLIENT` is a real `ca-pub-` id (never invent one; `.env.ex` is blank). Slots go through `<AdSlot preset=...>` (gated by `src/lib/ads.ts`), never near the hero, play buttons or player; the player dialog hides `.tmc-ad`. Placements, consent, ads.txt and the report-only CSP are in `docs/ads.md`; `npm run test:ads` covers them.
- Every page passes `Layout` a title, description and translated `imageAlt`; game and maps pages use `GameBannerPath(slug, locale)` (`/og/<slug>.jpg`, `/og/<locale>/<slug>.jpg` for hotspot games), the rest `/og/site.jpg`. A new game needs `npm run brand` re-run (it reads `GAMES` and the covers), and a new page needs its `jsonLd` (at least a `BreadcrumbLd`). Pages without an address of their own take `noAlternates noindex`.
- Discord links all use `DISCORD_URL` (`https://dis.zeesgames.com`, an invite redirect) and fire the `discord` event with their `place`; Discord styling uses the `discord` colour token, nowhere else.
- Social accounts (YouTube, X, Facebook; no TikTok or Instagram) and the contact button live in `Socials.astro`, used by the footer and the home page's Discord section. The contact address is assembled by script on click and must never appear whole in the HTML or the JS bundle (grep `dist/` for it).
- Brand icons come from `react-icons/fa6` (lucide's are deprecated); everything else is `lucide-react`.

## Data

`python3 scripts/gen-maps.py <dir> <repo-root>` rebuilds `maps.json` and the map WebPs from an inventory of the map repos on x-tmc-dev02 (`~/godot/*-maps`; `PACK` in the script maps each pack to its game, and packs not in it are skipped): `<dir>` holds `inventory.json` and the screenshots under `shots/` copied from dev02. Each map row carries a `score` (brightness + contrast of its shot), which picks the game page's six previews. `originals.json` comes from hand-checked web research; every entry keeps its `source`.

A map with a pose in `scripts/map-views.json` is re-shot with `scripts/map-shot/run.sh scripts/map-views.json <fatal-contact|airdrift> <outdir>` (usage at its top; `fatal-contact|airdrift` and each pose's `game` name the dev02 checkouts `~/godot/game-fatal-contact` and `game-airdrift`, not site slugs), then resized to 960 px WebP over its file in `public/images/maps/` and its `score` in `maps.json` recomputed. `gen-maps.py` only writes WebPs that do not exist, so a re-shot one survives it. Each pose's `note` lists what the view still lacks next to the original; filling those gaps is game-side work (Kenney stand-ins, never source textures).

Game covers come from the Blender banner kit on x-tmc-dev02 (`~/banners/src`, README there): `build.sh <repo> cover` renders the scene text-free at 1920×1080 into `~/banners/covers/`; convert to WebP into `public/images/games/<slug>.webp`, then `npm run brand` for the share images. Never bake the title into a cover; the site prints it.
