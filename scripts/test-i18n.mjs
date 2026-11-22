// Translation parity: every locale catalogue (ui, games, controls) must match
// English key for key, with the same {placeholders} and plural forms, no empty
// strings, and no value identical to English unless it is allowlisted (brand
// names, key names, symbols). Run: npm run test:i18n (plain node, no build).
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { LOCALIZED_BANNER_SLUGS } from '../src/lib/og.ts'

const LOCALES = ['es', 'fr', 'de', 'ru', 'nl', 'ja', 'zh', 'pt']
const root = resolve(import.meta.dirname, '../src/i18n')
const load = async (dir, l) => Object.values(await import(pathToFileURL(`${root}/${dir}/${l}.ts`)))[0]

// Strings that legitimately stay as in English: brand names and product terms.
const ALLOW_ALL = new Set([
  "Zee's Games", 'TMC', 'The Modding Community', 'Discord', 'GitHub', 'YouTube', 'X', 'Facebook', 'Godot',
  'Fatal Contact', 'Airdrift', 'Playlot', 'Surf', 'Bhop', 'GunGame', 'Prop Hunt', 'DeathRun', "Garry's Mod",
])
// Paths that are names, not prose: key caps, repo names, game modes, map families.
const ALLOW_PATH = /^ui\.keys\.|^ui\.(servers\.deploy|goals\.community\.deploy)$|^ui\.maps\.families\.|^ui\.inspirations\.modes\[|^games\.[\w-]+\.modes\[/
// Per-language words that are spelled the same in that language (gaming and
// tech loanwords, or genuinely the same word). Each entry was checked by hand.
const COMMON = ['Chat', 'Menu', 'Maps', 'Original', 'Servers', 'Games', 'Game', 'Minigame', 'Minigames', 'Online', 'offline', 'Matchmaking', 'Sandbox', 'Sprint', 'Interface', 'Open source', 'Source', 'source', 'Browser', 'Desktop', 'Assets', 'Details', 'Links', 'Roadmap', 'Props', 'Dash', 'Loadout', 'General', 'Combat', 'Communication', 'Inspirations', 'Modes', 'Mobile', 'maps', '{map} in {title}', '{map} in {game}', "Zee's server"]
const ALLOW = {
  fr: new Set(COMMON), de: new Set(COMMON), nl: new Set(COMMON), es: new Set(COMMON), pt: new Set(COMMON),
  ru: new Set(), ja: new Set(), zh: new Set(['NPC AI']),
}

const problems = []
const bad = (loc, where, msg) => problems.push(`${loc} ${where}: ${msg}`)
const slots = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(',')
const hasLetters = (s) => /\p{L}/u.test(s.replace(/\{\w+\}/g, ''))
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const PLURAL = new Set(['zero', 'one', 'two', 'few', 'many', 'other'])
const isPlural = (v) => isObj(v) && 'other' in v && Object.keys(v).every((k) => PLURAL.has(k))

function walk(loc, path, en, x) {
  if (x === undefined) return bad(loc, path, 'missing')
  if (typeof en === 'string') {
    if (typeof x !== 'string') return bad(loc, path, 'not a string')
    if (!x.trim()) return bad(loc, path, 'empty')
    if (slots(en) !== slots(x)) bad(loc, path, `placeholders {${slots(x)}} differ from English {${slots(en)}}`)
    if (x === en && hasLetters(en) && !ALLOW_ALL.has(en) && !ALLOW_PATH.test(path) && !ALLOW[loc]?.has(en))
      bad(loc, path, `identical to English: ${JSON.stringify(en.slice(0, 60))}`)
    return
  }
  if (Array.isArray(en)) {
    if (!Array.isArray(x)) return bad(loc, path, 'not an array')
    if (x.length !== en.length) bad(loc, path, `${x.length} entries, English has ${en.length}`)
    en.forEach((e, i) => walk(loc, `${path}[${i}]`, e, x[i]))
    return
  }
  if (isPlural(en)) {
    if (!isObj(x) || !('other' in x)) return bad(loc, path, 'plural needs forms with `other`')
    for (const [k, v] of Object.entries(x)) if (!v || typeof v !== 'string') bad(loc, `${path}.${k}`, 'empty plural form')
    const cats = new Intl.PluralRules(loc === 'zh' ? 'zh-CN' : loc).resolvedOptions().pluralCategories
    // `many` for es/fr/pt only covers millions ("1 million of maps"); needed in ru only.
    for (const c of cats) if (!(c in x) && (c !== 'many' || loc === 'ru')) bad(loc, path, `plural form "${c}" missing`)
    for (const k of Object.keys(x)) if (!cats.includes(k)) bad(loc, path, `plural form "${k}" unused by ${loc}`)
    for (const [k, v] of Object.entries(x)) if (typeof v === 'string' && slots(v) !== slots(en.other)) bad(loc, `${path}.${k}`, 'placeholders differ')
    return
  }
  if (isObj(en)) {
    for (const k of Object.keys(en)) walk(loc, `${path}.${k}`, en[k], x?.[k])
    for (const k of Object.keys(x ?? {})) if (!(k in en)) bad(loc, `${path}.${k}`, 'extra key not in English')
  }
}

for (const dir of ['ui', 'games', 'controls']) {
  const en = await load(dir, 'en')
  for (const l of LOCALES) walk(l, dir, en, await load(dir, l))
}

// Generated assets: a share banner per locale for each hotspot game (their
// text is localized; `npm run brand` draws them), and, when dist/ is built, one
// install manifest per locale carrying that locale's description, lang and start_url.
const site = resolve(import.meta.dirname, '..')
const TAG = { es: 'es', fr: 'fr', de: 'de', ru: 'ru', nl: 'nl', ja: 'ja', zh: 'zh-CN', pt: 'pt' }
const enUi = await load('ui', 'en')
for (const slug of LOCALIZED_BANNER_SLUGS) {
  if (!enUi.meta.bannerTaglines[slug]) bad('en', `ui.meta.bannerTaglines.${slug}`, 'missing')
  for (const l of LOCALES) if (!existsSync(`${site}/public/og/${l}/${slug}.jpg`)) bad(l, `public/og/${l}/${slug}.jpg`, 'missing (npm run brand)')
}
const manifestFile = (l) => `${site}/dist/${l === 'en' ? '' : l + '/'}site.webmanifest`
if (existsSync(manifestFile('en'))) {
  const seen = new Set()
  for (const l of ['en', ...LOCALES]) {
    if (!existsSync(manifestFile(l))) { bad(l, manifestFile(l), 'manifest missing from dist'); continue }
    const m = JSON.parse(readFileSync(manifestFile(l), 'utf8'))
    const ui = await load('ui', l)
    if (m.description !== ui.meta.siteDescription) bad(l, 'site.webmanifest', 'description is not the locale\'s')
    if (m.lang !== (TAG[l] ?? 'en')) bad(l, 'site.webmanifest', `lang ${m.lang}`)
    if (m.start_url !== (l === 'en' ? '/' : `/${l}/`)) bad(l, 'site.webmanifest', `start_url ${m.start_url}`)
    seen.add(m.description)
    for (const html of [l === 'en' ? 'index.html' : `${l}/index.html`])
      if (!readFileSync(`${site}/dist/${html}`, 'utf8').includes(`rel="manifest" href="${l === 'en' ? '' : '/' + l}/site.webmanifest"`)) bad(l, html, 'does not link its locale\'s manifest')
  }
  if (seen.size !== 9) bad('all', 'site.webmanifest', 'manifest descriptions are not all different')
}

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} translation problem(s)`)
  process.exit(1)
}
console.log(`i18n parity OK: ui, games, controls, hotspot banners${existsSync(manifestFile('en')) ? ', manifests' : ' (no dist: manifests unchecked)'} x ${LOCALES.length} locales`)
