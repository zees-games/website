import { useEffect } from 'react'
import { ConsentBanner } from '@modcommunity/shared/ads'
import type { AdsConfig } from '@modcommunity/shared/ads/core'

interface Props {
  config: AdsConfig
  text: string
  acceptLabel: string
  rejectLabel: string
  privacyHref: string
  privacyLabel: string
  ariaLabel: string
}

/**
 * The shared consent banner as an island, with the site's own strings. The
 * shared banner hard-codes an English aria-label, so the localised one is set
 * on its dialog after it mounts. It is not a Google-certified CMP: see docs/ads.md.
 */
export default function AdsConsent({ ariaLabel, ...banner }: Props) {
  useEffect(() => {
    const el = document.querySelector('[data-tmc-cmp]')
    if (el) el.setAttribute('aria-label', ariaLabel)
  })
  return <ConsentBanner {...banner} />
}
