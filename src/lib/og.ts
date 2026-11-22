/**
 * Share banners (`npm run brand` draws them). Most carry only proper nouns
 * and the address, so one image serves every locale (`/og/<slug>.jpg`). A game
 * with its own site (a TMC hotspot) also carries that site's tagline and a
 * "free, open source" line, so those have one banner per language: English at
 * `/og/<slug>.jpg`, the others at `/og/<locale>/<slug>.jpg`.
 */
export const LOCALIZED_BANNER_SLUGS = ['prop-hunt', 'playlot', 'fatal-contact', 'airdrift'] as const

/** The banner path of a game's share image in `locale` (a locale code, `en` for the default). */
export const GameBannerPath = (slug: string, locale: string): string =>
  locale !== 'en' && (LOCALIZED_BANNER_SLUGS as readonly string[]).includes(slug) ? `/og/${locale}/${slug}.jpg` : `/og/${slug}.jpg`
