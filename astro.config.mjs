// @ts-check
import { defineConfig } from 'astro/config'
import { loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { IsAdsClient } from '@modcommunity/shared/ads/core'
import { AdsCspConf } from './src/lib/ads-csp'
import { MovedPagePaths, NginxMovedMap } from './src/lib/redirects'

// Mirrors LOCALES / LANG_TAG in src/i18n/config.ts (English has no prefix).
const LOCALES = { en: 'en', es: 'es', fr: 'fr', de: 'de', ru: 'ru', nl: 'nl', ja: 'ja', zh: 'zh-CN', pt: 'pt' }

// The site's own public origin. Mirrors `SITE_URL` in `src/lib/site.ts`; Astro
// needs it here too, or it refuses to emit a sitemap.
const SITE = (process.env.PUBLIC_SITE_URL ?? 'https://zeesgames.com').replace(/\/+$/, '')

// The game and maps pages that moved to a game's own site (src/lib/redirects.ts).
const MOVED = MovedPagePaths()

// Play Solo's `/api/play/<slug>` under `npm run dev`: the same proxy to TMC's
// hotspot API that docker/41-solo.sh gives nginx, with the token from .env (not
// PUBLIC_, so never inlined into a page). Unset: the dev route 503s like nginx.
const ENV = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '')
const TMC_API = (ENV.TMC_API_URL || 'https://moddingcommunity.com').replace(/\/+$/, '')
const SOLO_PROXY = {
  '/api/play': {
    target: TMC_API,
    changeOrigin: true,
    rewrite: (/** @type {string} */ path) => `/api/app/v1/hotspot/play?app=${encodeURIComponent(path.replace(/^\/api\/play\//, ''))}`,
    headers: ENV.TMC_HOTSPOT_TOKEN ? { Authorization: `Bearer ${ENV.TMC_HOTSPOT_TOKEN}` } : {},
    bypass: (/** @type {any} */ _req, /** @type {any} */ res) => {
      if (ENV.TMC_HOTSPOT_TOKEN) return undefined
      res.statusCode = 503
      res.setHeader('Content-Type', 'application/json')
      res.end('{"ok":false,"code":"solo_off"}')
      return false
    },
  },
}

export default defineConfig({
  site: SITE,
  // Astro's compressor drops the space between text and a following inline
  // element on a new line, gluing words together.
  compressHTML: false,
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['x-tmc-dev01', 'tmcdev.net'], proxy: SOLO_PROXY },
  },
  integrations: [
    react(),
    // Pages that moved to a game's own site are 301s, not pages: keep them out.
    sitemap({ i18n: { defaultLocale: 'en', locales: LOCALES }, filter: (page) => !MOVED.has(new URL(page).pathname) }),
    // Crawlers and people look for /sitemap.xml; the integration only writes
    // sitemap-index.xml, so publish the same index under both names. Runs
    // after sitemap() because build hooks run in integration order.
    {
      name: 'sitemap-xml',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir))
        },
      },
    },
    // nginx's table of moved pages (old path -> the game's own site), from the
    // same content the pages are built from, so it cannot drift. Written beside
    // dist/, not into it: it is server config, not a file to serve. The image
    // copies it to /etc/nginx/moved.map (Dockerfile, nginx.conf.template).
    {
      name: 'nginx-moved-map',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const out = new URL('../dist-nginx/', dir)
          await mkdir(out, { recursive: true })
          await writeFile(new URL('moved.map', out), NginxMovedMap())
        },
      },
    },
    // The CSP header nginx adds while ads are on (src/lib/ads-csp.ts); an empty
    // include otherwise, and no ads.txt while off. Copied to /etc/nginx/ads-csp.conf by the Dockerfile.
    {
      name: 'ads-csp',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const out = new URL('../dist-nginx/', dir)
          await mkdir(out, { recursive: true })
          const on = IsAdsClient(ENV.PUBLIC_ADSENSE_CLIENT)
          await writeFile(new URL('ads-csp.conf', out), AdsCspConf(on))
          // A static build writes the endpoint's 404 body as a file: with ads off
          // there must be no /ads.txt at all (nginx then answers 404).
          if (!on) await rm(new URL('ads.txt', dir), { force: true })
        },
      },
    },
  ],
})
