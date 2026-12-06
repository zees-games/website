// Ads: off unless a real publisher id is set; allow/deny by page; the CSP include.
import test from 'node:test'
import assert from 'node:assert/strict'
import { AdsAllowed, GridSlotIndexes, ReadSiteAds, SlotHtml } from '../src/lib/ads.ts'
import { AdsCspConf } from '../src/lib/ads-csp.ts'

const ON = ReadSiteAds({ PUBLIC_ADSENSE_CLIENT: 'ca-pub-1234567890123456', PUBLIC_ADSENSE_SLOTS: 'list-row=1111111111,footer=2222222222,in-article=3333333333,end-of-content=4444444444' })

test('config off: unset, empty and placeholder ids render nothing', () => {
  for (const id of [undefined, '', 'ca-pub-XXXXXXXXXXXXXXXX', 'pub-123']) {
    const ads = ReadSiteAds({ PUBLIC_ADSENSE_CLIENT: id })
    assert.equal(ads, null)
    assert.equal(AdsAllowed(ads, '/'), false)
    assert.equal(SlotHtml(ads, '/', 'footer', 'Advertisement'), '')
    assert.deepEqual(GridSlotIndexes(30, ads), [])
  }
})

test('config on: public pages in every locale are allowed', () => {
  for (const path of ['/', '/de/', '/fatal-contact', '/es/fatal-contact', '/goals', '/ja/inspirations', '/fatal-contact/maps']) {
    assert.equal(AdsAllowed(ON, path), true, path)
  }
})

test('deny: privacy, 404, noindex, redirects, play and api routes', () => {
  for (const path of ['/privacy', '/fr/privacy', '/404', '/api/play/x', '/play/x', '/status']) assert.equal(AdsAllowed(ON, path), false, path)
  assert.equal(AdsAllowed(ON, '/goals', { noindex: true }), false)
  assert.equal(AdsAllowed(ON, '/goals', { isRedirect: true }), false)
  assert.equal(AdsAllowed(ON, '/goals', { status: 404 }), false)
})

test('slots carry the localised label, a reserved height and the tmc-ad class', () => {
  const html = SlotHtml(ON, '/goals', 'in-article', 'Werbung')
  assert.match(html, /class="[^"]*tmc-ad/)
  assert.match(html, /Werbung/)
  assert.match(html, /min-height:280px/)
  assert.match(html, /data-ad-client="ca-pub-1234567890123456"/)
  assert.equal(SlotHtml(ON, '/privacy', 'in-article', 'Werbung'), '')
})

test('grid slots fall on whole rows and never at the end', () => {
  assert.deepEqual(GridSlotIndexes(7, ON), [])
  assert.deepEqual(GridSlotIndexes(20, ON), [8, 17])
  assert.deepEqual(GridSlotIndexes(9, ON), [])
})

test('CSP include: empty while off, report-only with the Google origins while on', () => {
  assert.doesNotMatch(AdsCspConf(false), /add_header/)
  const on = AdsCspConf(true)
  assert.match(on, /^add_header Content-Security-Policy-Report-Only "/)
  assert.match(on, /pagead2\.googlesyndication\.com/)
  assert.match(on, /googleads\.g\.doubleclick\.net/)
})
