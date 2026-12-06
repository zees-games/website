import { MergeAdsCsp } from '@modcommunity/shared/ads/core'

/**
 * The site sends no Content-Security-Policy today, so there is nothing to
 * break and nothing to merge into. While ads are on, nginx sends this policy
 * in REPORT-ONLY mode: broad enough for the site (inline scripts, Umami's
 * origin, TMC's player frame), with Google's AdSense origins merged in by the
 * shared `MergeAdsCsp`, so a violation shows up in the console without blocking
 * anything. Tighten it and switch to enforcing in a later change, once the
 * report is clean on a real publisher id.
 */
export const ADS_CSP_BASELINE =
  "default-src 'self' https:; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:; frame-src 'self' https:; object-src 'none'; base-uri 'self'"

/** The nginx include (docker/nginx.conf.template): the policy header while ads are on, an empty file otherwise. */
export function AdsCspConf(on: boolean): string {
  if (!on) return '# Ads are off (PUBLIC_ADSENSE_CLIENT is unset): no CSP header.\n'
  const policy = MergeAdsCsp(ADS_CSP_BASELINE)
  return `add_header Content-Security-Policy-Report-Only ${JSON.stringify(policy)} always;\n`
}
