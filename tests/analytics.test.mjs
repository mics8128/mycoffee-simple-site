import assert from "node:assert/strict"
import { test } from "node:test"
import { setTimeout as delay } from "node:timers/promises"

import { GET } from "../src/app/api/analytics/region/route.ts"
import { createPageTracker } from "../src/components/page-views.ts"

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
    delete globalThis.window
    delete globalThis.location
    delete globalThis.document
  })
  return scripts
}

test("invalid IDs and non-public pages never even request a decision", async (t) => {
  browser(t, () => Response.json({ analytics: true }))
  for (const value of [undefined, "", "G-1", "G-localtest0", "G-LOCALTEST0&x=1", "GT-LOCALTEST0"]) {
    await createPageTracker(value)("/")
  }
  await createPageTracker(id)("/404/secret")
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
      const track = createPageTracker(id)
      await track("/")
      await track("/coffee")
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
  await createPageTracker(id)("/")
  assert.equal(timeout.mock.calls[0].arguments[0], 3000)
  assert.equal(scripts.length, 0)
  assert.equal(window.dataLayer, undefined)
})

test("waits for approval and load; sends one clean view per public navigation", async (t) => {
  const decision = Promise.withResolvers()
  const scripts = browser(t, () => decision.promise)
  document.readyState = "interactive"
  const track = createPageTracker(id)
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
  decision.resolve(Response.json({ analytics: true }))
  await delay(0)
  assert.equal(scripts.length, 0)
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
  const track = createPageTracker(id)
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
  const track = createPageTracker(id)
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
  const track = createPageTracker(id)
  await track("/")
  location.pathname = "/private"
  assert.equal(window[key], true)
  await track(location.pathname)
  window[key] = true
  location.pathname = "/coffee"
  await track(location.pathname)
  assert.equal(window[key], true)
  assert.equal(window.dataLayer.filter(entry => entry[0] === "event").length, 1)
})
