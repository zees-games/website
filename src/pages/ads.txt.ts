import type { APIRoute } from 'astro'
import { AdsTxtResponse } from '@modcommunity/shared/ads/core'

/** Google's authorised-sellers file. Answers 404 (an empty file in the static build) while PUBLIC_ADSENSE_CLIENT is unset. */
export const GET: APIRoute = () => AdsTxtResponse(import.meta.env.PUBLIC_ADSENSE_CLIENT)
