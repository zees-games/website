import type { Locale } from '../i18n/config'
import type { ZeeServer } from '../data/servers'
import { TmcEmbedHref, TmcServerPlayHref } from './site'

/**
 * The attributes that make a link play one of Zee's servers in place
 * (PlayWindow frames TMC's quick play into that server). The href is the
 * server's play page on TMC, for no-JS and modified clicks. No Umami attributes:
 * Umami's click handler would follow the href itself; PlayWindow tracks it.
 */
export function ServerPlay(s: ZeeServer, locale: Locale, place: string): Record<string, string> {
  return {
    href: TmcServerPlayHref(s, locale),
    'data-play': 'server',
    'data-src': TmcEmbedHref(s.app, locale, s.tmcId),
    'data-slug': s.app,
    'data-server': s.id,
    'data-title': s.name,
    'data-place': place,
  }
}
