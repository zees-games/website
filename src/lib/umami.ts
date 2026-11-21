/**
 * Umami event tracking, the same shape as website-learn's `src/lib/umami.ts`:
 * a registry of names, a `track()` for scripts that can never throw, and
 * `Ev()` for the static links, which Umami's own script tracks from
 * `data-umami-event` attributes without any code of ours.
 *
 * A pageview here already says which game and which language a visitor read.
 * What it cannot say is the one thing this site is for: whether they left for
 * TMC to play, and from which button. Nearly every link that matters leaves the
 * site, so the events below are mostly those exits, named, with the game.
 *
 * Rules, borrowed from website-city and website-learn:
 * - Do not register a name nothing fires. Every name below has a call site.
 * - An event carries identifiers (game slug, map id, repo, place), never a
 *   translated label, so one button is one row in Umami, not nine.
 */
export const UMAMI_EVENTS = [
  /*
   * Playing, in place on this page (PlayWindow). `game` is the slug; `place` is
   * where the button sits (`game` page, `maps` page, `server` page, `servers`
   * list), which says whether the maps page sells the game or only gets read.
   * play_solo is the browser build alone, play_quick TMC's quick play joining
   * the best server, play_server quick play into one of Zee's servers.
   */
  'play_solo',
  'play_quick',
  'play_server',
  /** The player could not start (`mode`: solo | quick; `why`: unavailable | offline | network | slow). */
  'play_error',
  /** A game's page on TMC (`place`: buttons on the game or maps page, or the game page's sidebar). */
  'tmc_game',
  /** A game's server browser on TMC. */
  'tmc_servers',
  /** A game's roadmap, changelog or bug tracker on TMC (`surface`: roadmap | changelog | bugs). */
  'tmc_surface',
  /**
   * A game's own site, a TMC hotspot such as prophunt.net, where links to that
   * game go instead of its (moved) page here (`game`, `host`; `place`:
   * servers | server | inspirations | moved; `page`: home | how-to). Game cards keep
   * `game_card`.
   */
  'game_site',
  /** Standout Servers' rankings (`place`: game sidebar or servers page; `game` on the game page). */
  'standout',
  /** The generic "Play on TMC" / "all games on TMC" links (`place`: header, menu, home, goals, footer). */
  'tmc_play',

  /*
   * GitHub. `kind` is game | maps | pack | site | org | deploy and `repo` the repository, so
   * "do map packs get looked at" is one filter.
   */
  'repo_link',

  /** The GameSpice link (`place`: home). */
  'gamespice_link',

  /** The Discord invite (`place`: header, menu, home, game, goals, footer). */
  'discord',
  /** A social account (`network`: youtube | x | facebook; `place`: home, footer). */
  'social',
  /** The contact email button (`place`: home, footer); the address is never in the event. */
  'contact',

  /* Moving around: which entry into a game gets used. */
  /** A game card (`place`: games | minigames | more), carrying the game. */
  'game_card',
  /** A map thumbnail on a game page, which deep-links into its maps page (games without their own site only). */
  'map_preview',
  /** A link to one of Zee's server pages (`place`: servers | game | server), carrying the server. */
  'server_card',
  /** The copy button beside a server's address, carrying the server. */
  'copy_address',

  /*
   * The maps page's search and family chips run in the page and never touch
   * the URL. `maps_search` fires debounced on a settled query, with the hit
   * count; `results: 0` is someone looking for a map the pack does not have.
   */
  'maps_search',
  'maps_filter',

  /** The language picker: `from` and `to` locales. */
  'locale_change',

  /*
   * Moving around inside the site. `place` is where the link sits (header,
   * menu, footer, home, game, maps, server, servers, 404) and `to` a fixed
   * destination id (games, servers, goals, inspirations, game, maps,
   * moderation), never a translated label.
   */
  'nav_link',
  /** The language or mobile menu being opened (`menu`: language | nav). */
  'menu_toggle',
  /** A link to a game's inspiration, on a game page or the inspirations page (`place`). */
  'inspiration_link',
  /** The source of a map's original screenshot (`game`). */
  'map_source',

  /*
   * nginx serves one 404.html for every missing path, so Umami files them all
   * as one pageview; this event keeps the path that missed.
   */
  'not_found',
] as const

export type UmamiEventName = (typeof UMAMI_EVENTS)[number]

export type UmamiEventData = Record<string, string | number | boolean | null | undefined>

declare global {
  interface Window {
    umami?: { track: (name: string, data?: UmamiEventData) => void }
  }
}

/**
 * Fire an event from a script. Safe before the Umami script has loaded (or when
 * it is not configured at all), and it never throws: analytics must never be
 * able to break a page.
 */
export function track(name: UmamiEventName, data?: UmamiEventData): void {
  try {
    if (typeof window === 'undefined') return
    // An event fired while the page loads (the 404 one) can run before Umami's
    // deferred script has; send it once the page has finished loading instead.
    if (!window.umami && document.readyState !== 'complete') {
      window.addEventListener('load', () => track(name, data), { once: true })
      return
    }
    window.umami?.track(name, { path: window.location.pathname, locale: LocaleFromPath(window.location.pathname), ...data })
  } catch {
    // Swallowed on purpose.
  }
}

/** The locale a path is under; English has no prefix. */
export function LocaleFromPath(path: string): string {
  return /^\/(es|fr|de|ru|nl|ja|zh|pt)(\/|$)/.exec(path)?.[1] ?? 'en'
}

/**
 * The attributes that make Umami's script track a click on an element, for
 * spreading onto a static link: `<a {...Ev('play_quick', { game, place })}>`.
 * Without the Umami script they are inert.
 */
export function Ev(name: UmamiEventName, data: Record<string, string | undefined> = {}): Record<string, string> {
  const attrs: Record<string, string> = { 'data-umami-event': name }
  for (const [k, v] of Object.entries(data)) if (v !== undefined) attrs[`data-umami-event-${k}`] = v
  return attrs
}

/**
 * `Ev()` for a link built as an HTML string (translated copy with `set:html`):
 * the attribute text to put inside the tag, values escaped.
 */
export function EvHtml(name: UmamiEventName, data: Record<string, string | undefined> = {}): string {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return Object.entries(Ev(name, data)).map(([k, v]) => ` ${k}="${esc(v)}"`).join('')
}

/**
 * `game_site` for a link to a game that leads to its own site (`GameHref`),
 * nothing for one that stays here (the pageview already counts it).
 */
export function GameSiteEv(game: { slug: string; site?: string }, place: string, page = 'home'): Record<string, string> {
  return game.site ? Ev('game_site', { game: game.slug, host: new URL(game.site).host, place, page }) : {}
}

/**
 * A typed query as a size bucket, never the text: what someone searched for
 * can be anything, and an event is not the place for it.
 */
export function LengthBucket(query: string): string {
  const n = query.trim().length
  if (n === 0) return '0'
  if (n <= 3) return '1-3'
  if (n <= 8) return '4-8'
  return '9+'
}
