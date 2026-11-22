import type { APIRoute } from 'astro'
import { UseI18n } from '../../i18n'
import { LANG_TAG, LocalePaths, LocalizePath, type Locale } from '../../i18n/config'

export const getStaticPaths = LocalePaths

/**
 * The install manifest, one per locale (`/site.webmanifest`, `/es/site.webmanifest`, ...):
 * its description, `lang` and `start_url` follow the page that links it. The
 * icons come from `npm run brand`.
 */
export const GET: APIRoute = ({ props }) => {
  const locale = (props as { locale: Locale }).locale
  const home = LocalizePath('/', locale)
  return new Response(
    JSON.stringify({
      name: "Zee's Games",
      short_name: "Zee's Games",
      description: UseI18n(locale).t.meta.siteDescription,
      lang: LANG_TAG[locale],
      dir: 'ltr',
      id: home,
      start_url: home,
      scope: '/',
      display: 'browser',
      background_color: '#05060f',
      theme_color: '#05060f',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  )
}
