import { LocalizePath, type Locale } from '../i18n/config'
import type { ZeeServer } from '../data/servers'

/**
 * Every origin the site links to. All are `PUBLIC_*` with a production
 * default: they ship to the browser, so none may ever be a secret.
 */
const trim = (u: string) => u.replace(/\/+$/, '')

export const SITE_URL = trim(import.meta.env.PUBLIC_SITE_URL ?? 'https://zeesgames.com')

/** The Modding Community, which hosts, lists and runs every game here. */
export const TMC_URL = trim(import.meta.env.PUBLIC_TMC_URL ?? 'https://moddingcommunity.com')

/** GameSpice, the open platform the games are built on. */
export const GAMESPICE_URL = trim(import.meta.env.PUBLIC_GAMESPICE_URL ?? 'https://gamespice.net')

/** Zee's Games' Discord server (an invite redirect we own, so the invite can change). */
export const DISCORD_URL = trim(import.meta.env.PUBLIC_DISCORD_URL ?? 'https://dis.zeesgames.com')

/** Zee's Games' social accounts. TikTok and X are left out on purpose. */
export const YOUTUBE_URL = trim(import.meta.env.PUBLIC_YOUTUBE_URL ?? 'https://www.youtube.com/@zees_games')
export const X_URL = trim(import.meta.env.PUBLIC_X_URL ?? 'https://x.com/zees_games')
export const FACEBOOK_URL = trim(import.meta.env.PUBLIC_FACEBOOK_URL ?? 'https://www.facebook.com/zeesgames')

export const GITHUB_ORG = 'https://github.com/zees-games'
export const SITE_REPO = `${GITHUB_ORG}/website`

/** A path on TMC in the reader's language: TMC prefixes locales the same way this site does. */
export const TmcHref = (path: string, locale: Locale) => `${TMC_URL}${LocalizePath(path, locale)}`

/** A game's page on The Modding Community. */
export const TmcGameHref = (slug: string, locale: Locale) => TmcHref(`/${slug}`, locale)

/**
 * TMC's play page for a game: it resolves the slug and opens its Play flow.
 * The href behind the Play Solo and Quick Play buttons, followed only without
 * JS or on a modified click (new tab); a plain click plays in place instead
 * (PlayWindow).
 */
export const TmcPlayHref = (slug: string, locale: Locale) => TmcHref(`/${slug}/play`, locale)

/**
 * TMC's quick play frame for a game, the one TMC page made to be framed by a
 * hotspot site: it joins the best server, or `server` (a TMC server id) when
 * given. The Quick Play buttons frame it in place.
 */
export function TmcEmbedHref(slug: string, locale: Locale, server?: string): string {
  const q = new URLSearchParams({ app: slug })
  if (server) q.set('server', server)
  return `${TmcHref('/embed/play', locale)}?${q}`
}

/**
 * This site's own route that asks TMC how to start a game solo, in the browser
 * (nginx proxies it to TMC's hotspot API with the site's hotspot token, which
 * never reaches the browser: docker/41-solo.sh). It answers TMC's envelope,
 * whose `data.frameUrl` is the game's browser build with `?solo=owner/repo`.
 */
export const SoloApi = (slug: string) => `/api/play/${encodeURIComponent(slug)}`

/** A game's servers on TMC. */
export const TmcServersHref = (slug: string, locale: Locale) => TmcHref(`/${slug}/servers/browse`, locale)

/** What TMC says and plans about a game, at `/<slug>/<surface>` there. */
export const TMC_SURFACES = ['roadmap', 'changelog', 'bugs'] as const
export type TmcSurface = (typeof TMC_SURFACES)[number]

/** A game's roadmap, changelog or bug tracker on TMC. */
export const TmcSurfaceHref = (slug: string, surface: TmcSurface, locale: Locale) => TmcHref(`/${slug}/${surface}`, locale)

/** One of Zee's servers on TMC: its page there. */
export const TmcServerHref = (s: ZeeServer, locale: Locale) => TmcHref(`/${s.app}/s/${s.tmcId}`, locale)

/** One of Zee's servers: its page on TMC, launching on arrival. */
export const TmcServerPlayHref = (s: ZeeServer, locale: Locale) => TmcHref(`/${s.app}/s/${s.tmcId}/play`, locale)

/** The deploy kit anyone can run a server of these games with. */
export const DEPLOY_REPO = 'https://github.com/modcommunity/dot-server-deploy'

export const RepoHref = (repo: string) => `${GITHUB_ORG}/${repo}`

/** Standout Servers, TMC's per-game server rankings (a TMC hotspot; its app pages use TMC's app url). */
export const STANDOUT_URL = trim(import.meta.env.PUBLIC_STANDOUT_URL ?? 'https://standoutservers.com')

/** A game's server ranking on Standout Servers. */
export const StandoutHref = (slug: string) => `${STANDOUT_URL}/${slug}`

/** A site's bare host for a label: `https://fatalcontact.net` -> `fatalcontact.net`. */
export const HostOf = (url: string) => new URL(url).host
