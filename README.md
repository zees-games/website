The website for [Zee's Games](https://zeesgames.com): open source multiplayer games made with
[Godot](https://godotengine.org) and run on [The Modding Community](https://moddingcommunity.com)'s
gaming platform. The games code lives in the [zees-games](https://github.com/zees-games) organisation.

A static [Astro](https://astro.build) site styled with Tailwind CSS.

## Pages

| Path | What |
| --- | --- |
| `/` | Every game, with Zee's running servers first |
| `/goals` | Why these games exist |
| `/<game>` | A game: summary, how to play, modes, Play Solo and Quick Play in the page's player |
| `/<game>/maps` | Every map in the game's map pack, with a link to the pack on GitHub; ported maps show the Godot version next to a screenshot of the original |

Every page also exists in Spanish, French, German, Russian, Dutch, Japanese, Chinese and Portuguese under `/es`, `/fr`, `/de`, `/ru`, `/nl`, `/ja`, `/zh` and `/pt` (English has no prefix), the same languages as The Modding Community.

`<game>` is the game's app address on The Modding Community, so `zeesgames.com/fatal-contact` and `moddingcommunity.com/fatal-contact` are the same game.

## Develop

```sh
npm install
cp .env.ex .env   # optional; every value has a production default
npm run dev
```

`npm run build` runs `astro check` and writes the static site to `dist/`.

## Deploy (Docker)

Step-by-step release commands and the post-deploy checks are in [DEPLOY.md](DEPLOY.md).

The image builds the site and serves `dist/` from nginx. `.env` is read twice: at **build** time for the `PUBLIC_*` origins, which are inlined into the pages, and at **container start** for the Umami settings, Play Solo's token and compose's ports.

```sh
cp .env.ex .env   # set the origins, UMAMI_*, INTERNAL_PORT, BIND_ADDR, BIND_PORT
docker compose up -d --build
```

Analytics: set `UMAMI_SRC` and `UMAMI_WEBSITE_ID` in `.env` to load [Umami](https://umami.is). They are read when the container starts, so `docker compose up -d --force-recreate` applies a change without a rebuild. The custom events are listed in `src/lib/umami.ts`.

Play Solo: set `TMC_HOTSPOT_TOKEN` (this site's TMC hotspot token, a secret) and optionally `TMC_API_URL` in `.env`. The container proxies `/api/play/<game>` to TMC with it, read at start like Umami; unset, Play Solo says it is unavailable and Quick Play still works. `npm run dev` proxies the same route from `.env`.

The icon set and share banners in `public/` and `public/og/` are generated: `npx playwright install chromium` once, then `npm run brand` after adding a game or changing a cover.

Put a TLS-terminating reverse proxy in front of `BIND_ADDR:BIND_PORT`.

## Data

- `src/data/games.ts`: the games, written by hand. A game with its own `site` has no pages here (its card links to the site): its game and maps pages answer with a 301 to that site (`src/lib/redirects.ts`, `dist-nginx/moved.map`).
- `src/i18n/ui/<locale>.ts`, `src/i18n/games/<locale>.ts`: the site's text and each game's description, per language.
- `src/data/maps.json`: maps per game, generated from the map repositories by `scripts/gen-maps.py`.
- `src/data/originals.json`: for each ported map, a screenshot of the original and where it came from.

## Status

- This website is still a big work in progress and in development. A lot of it works, but it is not ready for general release or use yet.
- [GameSpice](https://gamespice.net) and the games together are now over 1.5 million lines of code as a whole. There is a lot to it, and that is a big part of why things take time.
- It is developed by one person right now, [gamemann](https://github.com/gamemann).
- Expect rough edges, crashes and breaking changes.
- Report problems on the [issue tracker](https://github.com/zees-games/website/issues).

## Licence

MIT, except the screenshots of original maps in `public/images/originals/`, which belong to their authors. See [LICENSE](LICENSE).
