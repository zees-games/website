/*
 * Google AdSense, via the shared module (@modcommunity/shared/ads/core). Off
 * unless PUBLIC_ADSENSE_CLIENT is a real `ca-pub-<digits>` id: then nothing is
 * rendered, no script is loaded and /ads.txt is a 404. See docs/ads.md.
 *
 * PUBLIC_* values are inlined into the pages at build time. Never put a secret
 * in one.
 */
import {
  AD_PRESETS,
  AdSlotHtml,
  ListAdIndexes,
  ReadAdsEnv,
  shouldShowAds,
  type AdPresetName,
  type AdsConfig,
  type AdsPageContext,
} from '@modcommunity/shared/ads/core'

type Env = Record<string, string | undefined>

/** The config for an environment, or null (ads off). Takes the env so tests can pass their own. */
export function ReadSiteAds(env: Env): AdsConfig | null {
  return ReadAdsEnv({
    PUBLIC_ADSENSE_CLIENT: env.PUBLIC_ADSENSE_CLIENT,
    PUBLIC_ADSENSE_SLOTS: env.PUBLIC_ADSENSE_SLOTS,
    PUBLIC_ADSENSE_MAX_PER_PAGE: env.PUBLIC_ADSENSE_MAX_PER_PAGE,
    PUBLIC_ADSENSE_LIST_EVERY: env.PUBLIC_ADSENSE_LIST_EVERY,
    PUBLIC_ADSENSE_ROOT_MARGIN: env.PUBLIC_ADSENSE_ROOT_MARGIN,
    PUBLIC_ADSENSE_TEST: env.PUBLIC_ADSENSE_TEST,
    PUBLIC_ADSENSE_WAIT_FOR_CONSENT: env.PUBLIC_ADSENSE_WAIT_FOR_CONSENT,
    PUBLIC_ADSENSE_DENY_PATHS: env.PUBLIC_ADSENSE_DENY_PATHS,
    PUBLIC_ADSENSE_COOKIE_DOMAIN: env.PUBLIC_ADSENSE_COOKIE_DOMAIN,
  })
}

export const ADS: AdsConfig | null = ReadSiteAds(import.meta.env ?? {})

/** Pages that never carry ads, on top of the shared policy: the privacy text and the server lists (no slots there). */
export const SITE_DENY_PATHS = ['/privacy', '/servers']

/** Whether a page may show ads. `noindex` pages (404, moved pages) never do. */
export function AdsAllowed(ads: AdsConfig | null, path: string, extra: Partial<AdsPageContext> = {}): boolean {
  if (!ads) return false
  return shouldShowAds({ path, denyPaths: [...SITE_DENY_PATHS, ...ads.denyPaths], ...extra })
}

/** The HTML of one slot (a preset from the shared module), '' when the page may not show ads. */
export function SlotHtml(ads: AdsConfig | null, path: string, preset: AdPresetName, label: string, extra: Partial<AdsPageContext> = {}): string {
  if (!ads || !AdsAllowed(ads, path, extra)) return ''
  const { format, minHeight } = AD_PRESETS[preset]
  const p = AD_PRESETS[preset] as { layout?: string; desktopOnly?: boolean }
  return AdSlotHtml(ads, preset, { format, minHeight, layout: p.layout, desktopOnly: p.desktopOnly, label })
}

/**
 * Indexes of grid tiles AFTER which a full-width in-feed slot goes. The gap is
 * rounded up to whole rows of the 3-column grid, so a slot never leaves a
 * half-empty row behind it.
 */
export function GridSlotIndexes(count: number, ads: AdsConfig | null, columns = 3): number[] {
  if (!ads || ads.listEvery <= 0) return []
  return ListAdIndexes(count, Math.ceil(ads.listEvery / columns) * columns)
}
