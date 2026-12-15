import assert from "node:assert/strict"
import { test } from "node:test"
import { setTimeout as delay } from "node:timers/promises"

import { GET } from "../src/app/api/analytics/region/route.ts"
import { createPageTracker } from "../src/components/page-views.ts"
import { site } from "../src/config/site.ts"

const id = "G-LOCALTEST0"
const origin = "https://example.test"

test("only trusted, assigned countries outside the exclusion list qualify", async (t) => {
  const original = process.env.VERCEL
  t.after(() => {
    if (original === undefined) delete process.env.VERCEL
    else process.env.VERCEL = original
  })
  async function allowed(country) {
    const headers = country ? { "x-vercel-ip-country": country } : {}
    return (await GET(new Request(origin, { headers })).json()).analytics
  }
  delete process.env.VERCEL
  assert.equal(await allowed("TW"), false)
  process.env.VERCEL = "0"
  assert.equal(await allowed("US"), false)
  process.env.VERCEL = "1"
  const excluded = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE AX GF GP MQ RE YT MF IS NO LI GB CH"
  for (const country of [...excluded.split(" "), undefined, "AA", "EU", "UK", "XK", "XX", "ZZ", "tw", "TW, US"]) {
    assert.equal(await allowed(country), false, country)
  }
  for (const country of ["TW", "US", "JP", "CA", "AU"]) assert.equal(await allowed(country), true, country)
})

function browser(t, fetchRegion) {
  globalThis.Element = class {
    constructor(href, parent) {
      this.href = href
      this.parent = parent
    }
    closest(selector) {
      if (selector !== "a[href]") return null
      return this.href ? this : this.parent?.closest(selector) ?? null
    }
    getAttribute(name) { return name === "href" ? this.href : null }
  }
  const scripts = []
  globalThis.window = new EventTarget()
  globalThis.location = new URL(`${origin}/?secret=1#secret`)
  globalThis.document = {
    readyState: "complete",
    referrer: "https://source.test/path?secret=2#secret",
    title: "Home",
    createElement: tag => ({ tag }),
    head: { append: script => scripts.push(script) },
  }
  t.mock.method(globalThis, "fetch", fetchRegion)
  t.after(() => {
    delete globalThis.Element
    delete globalThis.window
    delete globalThis.location
    delete globalThis.document
  })
  return scripts
}

function click(href, { nested = false, keyboard = false, canceled = false } = {}) {
  const link = new Element(href)
  const target = nested ? new Element(null, new Element(null, link)) : link
  if (keyboard) {
    const enter = new Event("keydown")
    Object.defineProperties(enter, { target: { value: target }, key: { value: "Enter" } })
    window.dispatchEvent(enter)
  }
  const event = new Event("click", { cancelable: true })
  Object.defineProperties(event, { target: { value: target }, detail: { value: keyboard ? 0 : 1 } })
  if (canceled) event.preventDefault()
  assert.equal(window.dispatchEvent(event), !canceled)
}

test("invalid IDs and non-public pages never even request a decision", async (t) => {
  browser(t, () => Response.json({ analytics: true }))
  for (const value of [undefined, "", "G-1", "G-localtest0", "G-LOCALTEST0&x=1", "GT-LOCALTEST0"]) {
    await createPageTracker(value, site)("/")
  }
  await createPageTracker(id, site)("/404/secret")
  click(site.links.maps)
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(window.dataLayer, undefined)
})

test("refusal, non-boolean approval, HTTP/network/JSON errors stay off across navigation", async (t) => {
  for (const response of [
    Response.json({ analytics: false }), Response.json({ analytics: "true" }), Response.json({ analytics: 1 }),
    Response.json({}), Response.json({ analytics: true }, { status: 500 }), new Response("invalid"), null,
  ]) {
    await t.test(String(response?.status ?? "network error"), async (t) => {
      const scripts = browser(t, () => {
        if (!response) throw new TypeError("Offline")
        return response
      })
      const track = createPageTracker(id, site)
      await track("/")
      await track("/coffee")
      click(site.links.line)
      assert.equal(fetch.mock.callCount(), 1)
      assert.equal(scripts.length, 0)
      assert.equal(window.dataLayer, undefined)
    })
  }
})

test("the three-second deadline covers a stalled response body", async (t) => {
  const scripts = browser(t, (_, { signal }) => ({
    ok: true,
    json: () => delay(4000, { analytics: true }, { signal }),
  }))
  const timeout = t.mock.method(AbortSignal, "timeout")
  await createPageTracker(id, site)("/")
  assert.equal(timeout.mock.calls[0].arguments[0], 3000)
  assert.equal(scripts.length, 0)
  assert.equal(window.dataLayer, undefined)
})

test("waits for approval and load; sends one clean view per public navigation", async (t) => {
  const decision = Promise.withResolvers()
  const scripts = browser(t, () => decision.promise)
  document.readyState = "interactive"
  const track = createPageTracker(id, site)
  const home = track("/")
  await track("/")
  const coffee = track("/coffee")
  assert.equal(fetch.mock.callCount(), 1)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, "/api/analytics/region")
  assert.equal(options.mode, "same-origin")
  assert.equal(options.redirect, "error")
  assert.equal(options.credentials, "omit")
  assert.equal(options.referrerPolicy, "no-referrer")
  assert.equal(options.cache, "no-store")
  assert.equal(window.gtag, undefined)
  click(site.links.maps)
  decision.resolve(Response.json({ analytics: true }))
  await delay(0)
  assert.equal(scripts.length, 0)
  click(site.links.menu)
  window.dispatchEvent(new Event("load"))
  await Promise.all([home, coffee])
  for (const path of ["/coffee", "/visit", "/story", "/links", "/"]) await track(path)
  location.pathname = "/private/secret"
  await track(location.pathname)
  assert.equal(window[`ga-disable-${id}`], true)
  location.pathname = "/"
  await track("/")
  assert.equal(window[`ga-disable-${id}`], false)
  assert.equal(scripts.length, 1)
  assert.equal(scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${id}`)
  assert.equal(scripts[0].async, true)
  assert.equal(scripts[0].fetchPriority, "low")
  assert.equal(scripts[0].referrerPolicy, "no-referrer")
  const commands = window.dataLayer.map(entry => Array.from(entry))
  const events = commands.filter(([command]) => command === "event")
  // The real tag can emit an implicit view at `js`, before processing `config`.
  const defaults = {}
  for (const [command, value, fields] of commands) {
    if (command === "set") Object.assign(defaults, value)
    if (command === "js" || command === "config") {
      assert.equal(fields?.send_page_view ?? defaults.send_page_view, false, command)
    }
    if (command === "event") {
      assert.equal(defaults.page_location, fields.page_location)
      assert.equal(defaults.page_referrer, fields.page_referrer)
    }
  }
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /secret/)
  assert.deepEqual(events.map(([command, name, fields]) => [command, name, fields.page_location, fields.page_referrer]), [
    ["event", "page_view", `${origin}/`, "https://source.test/path"],
    ["event", "page_view", `${origin}/coffee`, `${origin}/`],
    ["event", "page_view", `${origin}/visit`, `${origin}/coffee`],
    ["event", "page_view", `${origin}/story`, `${origin}/visit`],
    ["event", "page_view", `${origin}/links`, `${origin}/story`],
    ["event", "page_view", `${origin}/`, `${origin}/links`],
    ["event", "page_view", `${origin}/`, ""],
  ])
})

test("a late approval cannot load the tag on a 404 or expose its path as referrer", async (t) => {
  const scripts = browser(t, () => Response.json({ analytics: true }))
  const track = createPageTracker(id, site)
  const pending = track("/")
  location.pathname = "/private/secret"
  await track(location.pathname)
  await pending
  assert.equal(scripts.length, 0)
  location.pathname = "/story"
  await track(location.pathname)
  assert.equal(window.dataLayer.at(-1)[2].page_referrer, "")
})

test("an existing opt-out prevents both the region lookup and Google tag", async (t) => {
  const scripts = browser(t, () => Response.json({ analytics: true }))
  const key = `ga-disable-${id}`
  Object.defineProperty(window, key, { value: true })
  const track = createPageTracker(id, site)
  await track("/")
  await track("/private")
  await track("/links")
  assert.equal(window[key], true)
  assert.equal(fetch.mock.callCount(), 0)
  assert.equal(scripts.length, 0)
})

test("a visitor opting out while on a private path stays opted out after returning", async (t) => {
  browser(t, () => Response.json({ analytics: true }))
  const key = `ga-disable-${id}`
  const track = createPageTracker(id, site)
  await track("/")
  location.pathname = "/private"
  assert.equal(window[key], true)
  await track(location.pathname)
  window[key] = true
  location.pathname = "/coffee"
  click(site.links.reserve)
  await track(location.pathname)
  assert.equal(window[key], true)
  assert.equal(window.dataLayer.filter(entry => entry[0] === "event").length, 1)
})

test("one view and one native activation per navigation, including nested links and Enter", async (t) => {
  const scripts = browser(t, () => Response.json({ analytics: true }))
  const track = createPageTracker(id, site)
  const { links, telephone } = site
  const expected = []
  for (const [path, href, name, destination] of [
    ["/meeting", links.line, "line_click", "line"],
    ["/breakfast", links.breakfast, "breakfast_order_click", "breakfast"],
    ["/", links.maps, "directions_click", "google_maps"],
    ["/coffee", links.dripShop, "shop_click", "shopee"],
    ["/visit", `tel:${telephone}`, "phone_click", "phone"],
    ["/links", links.reserve, "reservation_click", "ichef_reserve"],
    ["/story", links.menu, "menu_click", "ichef_menu"],
    ["/breakfast", links.ubereats, "delivery_click", "ubereats"],
    ["/meeting", links.foodpanda, "delivery_click", "foodpanda"],
  ]) {
    location.pathname = path
    await track(path)
    await track(path)
    click(href, { nested: path === "/links", keyboard: path === "/meeting" })
    expected.push(["page_view", `${origin}${path}`], [name, { destination, source_page: path, page_location: origin + path }])
  }
  assert.equal(scripts.length, 1)
  const events = window.dataLayer.filter(entry => entry[0] === "event")
  assert.deepEqual(events.map(([, name, fields]) => [name, name === "page_view" ? fields.page_location : fields]), expected)
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /secret|tel:|cid=|422-6209/)
})

test("unlisted, canceled, private and opted-out activations never reach GA", async (t) => {
  browser(t, () => Response.json({ analytics: true }))
  const track = createPageTracker(id, site)
  await track("/")
  const before = window.dataLayer.length
  for (const href of [null, "/breakfast", site.links.instagram, site.links.analyticsOptOut,
    `${site.links.menu}?secret=1`, "tel:+123456789", "https://unknown.test/"]) click(href)
  click(site.links.maps, { canceled: true })
  location.pathname = "/meeting/secret"
  click(site.links.line)
  await track(location.pathname)
  click(site.links.line)
  window[`ga-disable-${id}`] = true
  location.pathname = "/breakfast"
  await track(location.pathname)
  click(site.links.breakfast)
  assert.equal(window.dataLayer.length, before)
})

test("each document keeps its own host and deduplicates repeated pathname effects", async (t) => {
  for (const host of [origin, "https://www.example.test"]) {
    await t.test(host, async (t) => {
      browser(t, () => Response.json({ analytics: true }))
      globalThis.location = new URL(`${host}/breakfast?secret=1#secret`)
      const track = createPageTracker(id, site)
      await Promise.all([track("/breakfast"), track("/breakfast")])
      click(site.links.breakfast, { nested: true, keyboard: true })
      const events = window.dataLayer.filter(entry => entry[0] === "event")
      assert.deepEqual(events.map(([, name, fields]) => [name, fields.page_location]), [
        ["page_view", `${host}/breakfast`],
        ["breakfast_order_click", `${host}/breakfast`],
      ])
    })
  }
})

test("the privacy page sends no view or click, even when a soft navigation reaches it after GA loaded", async (t) => {
  const scripts = browser(t, () => Response.json({ analytics: true }))
  const track = createPageTracker(id, site)
  await track("/")
  click("/privacy")
  location.pathname = "/privacy"
  await track(location.pathname)
  assert.equal(window[`ga-disable-${id}`], true)
  for (const href of [site.links.line, site.links.reserve, `tel:${site.telephone}`]) click(href)
  location.pathname = "/links"
  await track(location.pathname)
  assert.equal(scripts.length, 1)
  const events = window.dataLayer.filter(entry => entry[0] === "event")
  assert.deepEqual(events.map(([, name, fields]) => [name, fields.page_location, fields.page_referrer]), [
    ["page_view", `${origin}/`, "https://source.test/path"],
    ["page_view", `${origin}/links`, ""],
  ])
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /privacy/)
})
