# Ads (Google AdSense)

Wired with `@modcommunity/shared/ads/core` (docs/ads.md in the shared repo has the API and policy). **Off by default**: without `PUBLIC_ADSENSE_CLIENT` set to a real `ca-pub-<digits>` id nothing is rendered, no Google script loads, no banner shows and `/ads.txt` is absent. Everything is read at build time (`src/lib/ads.ts`); changing it is a rebuild.

## Env (`.env.ex`)

`PUBLIC_ADSENSE_CLIENT`, `PUBLIC_ADSENSE_SLOTS` (`list-row`, `in-article`, `end-of-content`, `footer`), and the optional `_MAX_PER_PAGE`, `_LIST_EVERY`, `_TEST`, `_WAIT_FOR_CONSENT`, `_DENY_PATHS`, `_COOKIE_DOMAIN`, `_ROOT_MARGIN`. A placement with no slot id renders nothing.

## Placements

| Page | Slots |
| --- | --- |
| Home | in-feed (`list-row`) between rows of the games grid, every `listEvery` tiles rounded up to whole rows; `footer` after the minigames |
| Game page | `in-article` at the end of the text column (after description, how to play, controls, maps); `end-of-content` before "more games". Never near the hero, the play buttons or the player |
| Maps page | `footer` below the list (the search hides cards, so none between them) |
| Goals, Inspirations | `in-article` after the second section; `end-of-content` at the end |
| Not shown | privacy, 404 and moved pages (noindex), servers pages (short listings), the player dialog |

While the player dialog (`#zg-player`) is open, `.tmc-ad` is hidden (`global.css`). The runtime collapses a slot in the first screen, over budget or unfilled. Labels are localised (`t.ads.label`).

## Consent and privacy

`src/components/AdsConsent.tsx` wraps the shared banner (Consent Mode v2 defaults to denied; GPC/DNT keep personalisation off). **It is not a Google-certified CMP**: set one up (Funding Choices) before monetising EU/UK/CH traffic. The privacy page (`/privacy`, nine locales, linked from the footer) covers Umami, Google advertising cookies, the consent choice and how to change it.

## ads.txt and CSP

`src/pages/ads.txt.ts` serves `google.com, pub-..., DIRECT, f08c47fec0942fa0` while on. The site sends no CSP, so the build writes `dist-nginx/ads-csp.conf` (Dockerfile copies it to `/etc/nginx/ads-csp.conf`, included at server level): empty while off, a **report-only** policy with Google's origins merged (`MergeAdsCsp`) while on. Tighten and enforce later.

## Tests

`npm run test:ads` (allow/deny, config off renders nothing, CSP include), `npm run test:i18n` (privacy and ad strings in all nine locales).
