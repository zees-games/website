# Copy to .env. Every PUBLIC_* value is inlined into the static pages at build
# time and ships to the browser, so none may ever be a secret. Rebuild the
# image after changing one.

# This site's own public origin (canonical URLs, Open Graph, sitemap).
PUBLIC_SITE_URL=https://zeesgames.com
# The Modding Community, which hosts and runs every game. Play buttons and game
# links point here.
PUBLIC_TMC_URL=https://moddingcommunity.com
# The Discord invite every Discord link points at.
PUBLIC_GAMESPICE_URL=https://gamespice.net
# GameSpice, the open platform the games are built on (linked from the home hero).
PUBLIC_GAMESPICE_URL=https://gamespice.net
PUBLIC_DISCORD_URL=https://dis.zeesgames.com
# The social accounts in the footer and the home page's Discord section.
PUBLIC_YOUTUBE_URL=https://www.youtube.com/@zees_games
PUBLIC_X_URL=https://x.com/zees_games
PUBLIC_FACEBOOK_URL=https://www.facebook.com/zeesgames

# Umami analytics, read when the container starts (a restart applies a change,
# no rebuild needed). Both must be set, or the pages carry no analytics at all.
# The website id is the UUID Umami shows after adding zeesgames.com as a website.
UMAMI_SRC=https://visitor.modcommunity.net/script.js
UMAMI_WEBSITE_ID=

# Google AdSense, OFF by default: with PUBLIC_ADSENSE_CLIENT unset (or not a real
# ca-pub-<digits> id) no ad, no banner and no Google script is rendered and
# /ads.txt is absent. The value below is a placeholder and does not validate.
# Inlined at build like every PUBLIC_* value; see docs/ads.md.
PUBLIC_ADSENSE_CLIENT=
# Slot ids per placement: list-row, in-article, end-of-content, footer.
# `list-row=123...,footer=456...` or JSON. A placement without an id stays empty.
PUBLIC_ADSENSE_SLOTS=
# Optional: PUBLIC_ADSENSE_MAX_PER_PAGE (3, 0 = unlimited), PUBLIC_ADSENSE_LIST_EVERY
# (8, 0 = never), PUBLIC_ADSENSE_TEST (1 = Google test ads),
# PUBLIC_ADSENSE_WAIT_FOR_CONSENT (1 = no script before a consent choice),
# PUBLIC_ADSENSE_DENY_PATHS, PUBLIC_ADSENSE_COOKIE_DOMAIN, PUBLIC_ADSENSE_ROOT_MARGIN.

# Play Solo, read when the container starts (and by `npm run dev`). Never
# PUBLIC_: the token is a secret. nginx proxies /api/play/<slug> to TMC's hotspot
# API with it, which answers the game's browser build to frame. The token is
# this site's hotspot token from TMC (zeesgames.com registered as a hotspot,
# which is also what lets TMC's player be framed here). Unset: Play Solo says
# it is unavailable; Quick Play works without it.
TMC_API_URL=https://moddingcommunity.com
TMC_HOTSPOT_TOKEN=

# The container (docker-compose.yml). nginx listens on INTERNAL_PORT inside the
# container; the host publishes it on BIND_ADDR:BIND_PORT.
INTERNAL_PORT=8010
BIND_ADDR=127.0.0.1
BIND_PORT=8010
