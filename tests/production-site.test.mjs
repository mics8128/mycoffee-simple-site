import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { createServer } from "node:net"
import { after, before, test } from "node:test"

import { closureDates, site } from "../src/config/site.ts"

let origin
let server
let serverOutput = ""
let serverReady = false

const exclusiveOrdering = /非掃碼|不(?:走|用|提供|支援|能|可)?(?:對著手機)?掃碼|只能(?:跟店員|掃碼)|必須掃碼/

const expectedLinks = {
  menu: "https://shop.ichefpos.com/store/139TPDhT/ordering",
  reserve: "https://shop.ichefpos.com/store/139TPDhT/reserve",
  maps: "https://www.google.com/maps?cid=8784052327471450092",
  dripShop: "https://shopee.tw/product/127168336/56422950370",
  instagram: "https://www.instagram.com/mycoffeetaiwan/",
  facebook: "https://www.facebook.com/mycoffeetaiwan/",
}

async function allocatePort() {
  const allocator = createServer()
  allocator.unref()
  await new Promise((resolve, reject) => {
    allocator.once("error", reject)
    allocator.listen(0, "127.0.0.1", resolve)
  })

  const address = allocator.address()
  assert(address && typeof address !== "string")
  const port = address.port
  await new Promise((resolve) => allocator.close(resolve))
  return port
}

async function waitForServer() {
  const deadline = Date.now() + 20_000

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js exited before becoming ready.\n${serverOutput}`)
    }

    try {
      const response = await fetch(origin)
      if (response.ok) return
    } catch {
      // The production server is still starting.
    }

    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  throw new Error(`Next.js did not start.\n${serverOutput}`)
}

function hrefsFrom(html) {
  return new Set(
    [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&")),
  )
}

before(async () => {
  const port = await allocatePort()
  origin = `http://127.0.0.1:${port}`
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    { cwd: process.cwd(), env: { ...process.env, NODE_ENV: "production", VERCEL: "1" } },
  )

  server.stdout.on("data", (chunk) => {
    serverOutput += chunk.toString()
  })
  server.stderr.on("data", (chunk) => {
    serverOutput += chunk.toString()
  })

  const earlyFailure = new Promise((_, reject) => {
    server.once("error", reject)
    server.once("exit", (code, signal) => {
      if (!serverReady) {
        reject(new Error(`Next.js exited early (${code ?? signal}).\n${serverOutput}`))
      }
    })
  })

  await Promise.race([waitForServer(), earlyFailure])
  serverReady = true
})

after(async () => {
  if (!server || server.exitCode !== null) return

  const gracefulExit = once(server, "exit")
  server.kill("SIGTERM")
  const exited = await Promise.race([
    gracefulExit.then(() => true),
    new Promise((resolve) => setTimeout(() => resolve(false), 1_000)),
  ])

  if (!exited && server.exitCode === null) {
    const forcedExit = once(server, "exit")
    server.kill("SIGKILL")
    await forcedExit
  }
})

test("the homepage exposes the approved visit-decision surface", async () => {
  const response = await fetch(origin)
  const html = await response.text()
  const hrefs = hrefsFrom(html)

  assert.equal(response.status, 200)
  assert.match(html, /<html lang="zh-Hant"/)
  assert.match(html, /走幾步路/)
  assert.match(html, /跟店員點餐，也可掃碼/)
  const hero = html.match(/<section class="hero page-shell"[^>]*>(.*?)<\/section>/s)?.[1]
  assert.ok(hero)
  assert.deepEqual([...hero.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m => [m[1], m[2]]), [
    [expectedLinks.maps, "導航到店"],
    [expectedLinks.dripShop, "線上買濾掛"],
  ])
  assert.match(hero, /蝦皮濾掛 10 入・藝妓或百韻/)
  assert.match(hero, /和店內節慶組合不同/)
  assert.match(hero, /中壢火車站步行約 5 分鐘/)
  assert(html.includes(`${site.capacity} 人包廂`))
  const visit = html.match(/<section [^>]*id="visit"[^>]*>(.*?)<\/section>/s)?.[1]
  assert.ok(visit)
  const rows = [...site.hours.open]
  if (site.hours.closed.days.length) rows.push(site.hours.closed)
  assert.equal(hero.match(/<dt>/g)?.length, rows.length)
  for (const row of rows) assert(hero.includes(row.label) && hero.includes(row.display))
  assert.doesNotMatch(visit, /<dl\b/)
  assert(hrefsFrom(visit).has("/visit#calendar"))
  assert.match(html, /桃園市中壢區中央東路 52 號/)
  assert.match(html, />查看最新菜單</)
  assert.match(html, />導航到店</)
  assert(hrefs.has("/meeting"))
  assert(hrefs.has("/breakfast"))
  assert(hrefs.has(expectedLinks.menu))
  assert(hrefs.has(expectedLinks.reserve))
  assert(hrefs.has(expectedLinks.maps))
  assert(hrefs.has("tel:+886-3-422-6209"))
  assert.doesNotMatch(html, /AI 選豆|30 秒開始|\/bean-match/)
})

test("the homepage integrates verified dine-in, takeout, and delivery clarity", async () => {
  const response = await fetch(origin)
  const html = await response.text()

  assert.match(html, /<nav class="site-nav" aria-label="頁面導覽"><a href="\/story">品牌故事<\/a><a href="\/#coffee">咖啡與輕食<\/a><a href="\/coffee">咖啡豆與濾掛<\/a><a href="\/visit">交通與來店<\/a><\/nav>/)

  // Integrated service context
  assert.match(html, /店內提供內用與外帶；外送可在 <a[^>]+href="https:\/\/www\.ubereats\.com\/tw\/store\/[^"]+"[^>]*>Uber Eats<\/a>、<a[^>]+href="https:\/\/www\.foodpanda\.com\.tw\/restaurant\/cx7j\/[^"]+"[^>]*>foodpanda<\/a>/)
  assert.match(html, /LINE 詢問包廂/)
  assert.doesNotMatch(html, /外送資訊請洽門市/)

  // Nuanced menu platform note
  assert.match(html, /iCHEF 公開頁供瀏覽菜單；訂購／付款依門市或該官方頁公告為準/)
  assert.doesNotMatch(html, /不支援直接線上付款|不支援下單付款/)
})

test("the homepage exposes canonical search and verified cafe data", async () => {
  const html = await (await fetch(origin)).text()

  assert.match(html, /<link rel="canonical" href="https:\/\/mycoffeetaiwan\.com\/?"/)
  assert(html.includes(`property="og:title" content="買咖啡 MyCoffee｜中壢咖啡廳・咖啡輕食、早餐與 ${site.capacity} 人包廂"`))
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/)
  assert.match(html, /application\/ld\+json/)
  assert.match(html, /"@type":"CafeOrCoffeeShop"/)
  assert.match(html, /"name":"買咖啡 MyCoffee \| 咖啡輕食"/)
  assert.match(html, /"telephone":"\+886-3-422-6209"/)
  assert.match(html, /"postalCode":"320"/)
  const graph = JSON.parse(html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])["@graph"]
  const cafe = graph.find((node) => node["@type"] === "CafeOrCoffeeShop")
  assert.deepEqual(cafe.openingHoursSpecification.map(({ dayOfWeek, opens, closes }) => [dayOfWeek, opens, closes]),
    site.hours.open.map((row) => [row.days, row.opens, row.closes]))
  assert.deepEqual((cafe.specialOpeningHoursSpecification ?? []).map(({ validFrom, validThrough, opens, closes }) =>
    [validFrom, validThrough, opens, closes]), closureDates.map((date) => [date, date, "00:00", "00:00"]))
  assert.match(html, /"@type":"FAQPage"/)
  assert.match(html, /"slogan":"[^"\n]*店員點餐或掃碼/)
  assert.match(html, /"name":"掃碼點餐","value":true/)
  assert.match(html, /"text":"可直接跟店員點餐，也可掃碼，依個人習慣選擇。/)
  assert.match(html, /"@type":"WebSite"/)
  assert.match(html, /"geo":\{"@type":"GeoCoordinates"/)
  assert.match(html, /"sameAs":\["https:\/\/www\.google\.com\/maps\?cid=8784052327471450092"/)
  // Self-written reviews/ratings are not allowed in structured data.
  assert.doesNotMatch(html, /aggregateRating|reviewCount|"Review"/i)
})

test("the story page tells the brand lineage and labels generated scenes", async () => {
  const response = await fetch(`${origin}/story`)
  const html = await response.text()

  assert.equal(response.status, 200)
  assert.match(html, /<link rel="canonical" href="https:\/\/mycoffeetaiwan\.com\/story"/)
  assert.match(html, /迪麥便利商店/)
  assert.match(html, /法市咖啡/)
  assert.match(html, /榛果/)
  assert.match(html, /"@type":"AboutPage"/)
  const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)[1]
  assert.match(main, /中央東路 52 號/)
  assert.doesNotMatch(main, /休息|兒子|接手/)
  assert.doesNotMatch(main, /不常見|全台|首批/)
  assert.equal(html.match(/<figcaption[^>]*>AI 生成情境示意，非店內實景<\/figcaption>/g)?.length, 2)
})

test("llms.txt gives AI assistants the core brand facts", async () => {
  const response = await fetch(`${origin}/llms.txt`)
  const text = await response.text()

  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type"), /text\/plain/)
  assert.match(text, /^# 買咖啡 MyCoffee/)
  assert.match(text, /桃園市中壢區中央東路 52 號/)
  assert(text.includes(`${site.capacity} 人包廂`))
  assert(text.includes("https://mycoffeetaiwan.com/visit#calendar"))
  assert.doesNotMatch(text, /12\/20、1\/1/)
  assert.match(text, /法市咖啡/)
  assert.match(text, /^- 服務：內用、外帶；可直接跟店員點餐，也可掃碼，依個人習慣選擇。外送可在 Uber Eats、foodpanda 搜尋「買咖啡」點餐，品項與時段以平台顯示為準。$/m)
  assert.doesNotMatch(text, exclusiveOrdering)
  assert.doesNotMatch(text, /外送請洽門市/)
  assert(text.includes(expectedLinks.menu))
  assert(text.includes("https://mycoffeetaiwan.com/meeting"))
  assert(text.includes("https://mycoffeetaiwan.com/breakfast"))
})

test("retired routes no longer expose the old experience", async () => {
  const beanResponse = await fetch(`${origin}/bean-match`, { redirect: "manual" })
  const prototypeResponse = await fetch(`${origin}/prototype/brand`)

  assert.equal(beanResponse.status, 308)
  assert.equal(new URL(beanResponse.headers.get("location"), origin).pathname, "/")
  assert.equal(prototypeResponse.status, 404)
})

test("the links page exposes LINE, ordering, reservation, and social profiles", async () => {
  const response = await fetch(`${origin}/links`)
  const html = await response.text()
  const hrefs = hrefsFrom(html)
  assert.match(html, /蝦皮濾掛 10 入・藝妓或百韻，和店內節慶組合不同/)

  assert.equal(response.status, 200)
  for (const href of [
    "https://line.me/R/ti/p/@925tnupb",
    "https://mai-coffee-breakfast.blackbean4096.chatgpt.site/",
    expectedLinks.menu,
    expectedLinks.reserve,
    expectedLinks.maps,
    expectedLinks.dripShop,
    expectedLinks.instagram,
    expectedLinks.facebook,
    "https://www.threads.com/@mycoffeetaiwan",
    "tel:+886-3-422-6209",
    "/privacy",
  ]) {
    assert(hrefs.has(href), href)
  }
  assert(!hrefs.has("/links"))
})

test("the shared footer keeps three contact actions and two quiet links", async () => {
  const line = "https://line.me/R/ti/p/@925tnupb"
  for (const path of ["/", "/story", "/visit", "/coffee", "/meeting", "/breakfast", "/privacy"]) {
    const html = await (await fetch(`${origin}${path}`)).text()
    const footer = html.match(/<footer class="site-footer">(.*?)<\/footer>/s)?.[1]
    const actions = footer?.match(/<nav class="footer-actions"[^>]*>(.*?)<\/nav>/s)?.[1]
    const more = footer?.match(/<nav class="footer-more"[^>]*>(.*?)<\/nav>/s)?.[1]
    assert.ok(actions && more, path)
    assert.match(footer, /中壢區中央東路 52 號/, path)
    assert.match(actions, />打電話 03 422 6209</, path)
    assert.deepEqual([...hrefsFrom(actions)], ["tel:+886-3-422-6209", line, ...(path === "/meeting" ? [] : [expectedLinks.reserve])], path)
    assert.deepEqual([...hrefsFrom(more)], path === "/privacy" ? ["/links"] : ["/links", "/privacy"], path)
    assert.deepEqual([...hrefsFrom(footer)], [...hrefsFrom(actions), ...hrefsFrom(more)], path)
  }
})

test("the privacy page gives a general notice without being indexed or linking to itself", async () => {
  const response = await fetch(`${origin}/privacy`)
  const html = await response.text()
  const hrefs = hrefsFrom(html)

  assert.equal(response.status, 200)
  assert.match(html, /<link rel="canonical" href="https:\/\/mycoffeetaiwan\.com\/privacy"/)
  assert.match(html, /<meta name="robots" content="noindex, follow"/)
  assert.match(html, /<h1 id="privacy-title">隱私權說明<\/h1>/)
  assert.match(html, /<h2 id="cookie-title">Cookie 設定<\/h2>/)
  assert.match(html, /<h2 id="external-title">外部網站<\/h2>/)
  assert.doesNotMatch(html, /冰島|_ga|GA4|page_view|ga-disable/)
  assert(hrefs.has("https://tools.google.com/dlpage/gaoptout?hl=zh-TW"))
  assert(!hrefs.has("/privacy"))
  assert.doesNotMatch(html, /googletagmanager\.com|google-analytics\.com/)
})

test("robots and sitemap expose the public pages", async () => {
  const robotsResponse = await fetch(`${origin}/robots.txt`)
  const robots = await robotsResponse.text()
  const sitemapResponse = await fetch(`${origin}/sitemap.xml`)
  const sitemap = await sitemapResponse.text()

  assert.equal(robotsResponse.status, 200)
  assert.match(robots, /User-Agent: \*/i)
  assert.match(robots, /Allow: \/$/m)
  assert.match(robots, /Sitemap: https:\/\/mycoffeetaiwan\.com\/sitemap\.xml/)

  assert.equal(sitemapResponse.status, 200)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/story<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/links<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/visit<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/coffee<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/meeting<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/mycoffeetaiwan\.com\/breakfast<\/loc>/)
  assert.match(sitemap, /<lastmod>/)
  assert.doesNotMatch(sitemap, /bean-match|prototype|privacy/)
})

test("every public page has its own title, description and canonical", async () => {
  const titles = new Set()
  const descriptions = new Set()

  for (const path of ["/", "/story", "/visit", "/coffee", "/links", "/meeting", "/breakfast"]) {
    const response = await fetch(`${origin}${path}`)
    const html = await response.text()
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]

    assert.equal(response.status, 200, path)
    assert.equal(html.match(/\bid="calendar"/g)?.length ?? 0, path === "/visit" ? 1 : 0, path)
    assert.doesNotMatch(html, /12\/20、1\/1/, path)
    if (path === "/links" || path === "/story") assert(hrefsFrom(html).has("/visit#calendar"), path)
    assert(title && !titles.has(title), `${path} title: ${title}`)
    assert(hrefsFrom(html).has("/privacy"), path)
    assert.doesNotMatch(html, /googletagmanager\.com|google-analytics\.com/, path)
    assert(description && !descriptions.has(description), `${path} description`)
    assert.doesNotMatch(html, exclusiveOrdering, path)
    if (path === "/") assert.match(description, /跟店員點餐，也可掃碼/)
    assert.match(html, new RegExp(`<link rel="canonical" href="https://mycoffeetaiwan\\.com${path === "/" ? "/?" : path}"`), path)
    titles.add(title)
    descriptions.add(description)
  }
})

test("the visit guide answers how to get there and how long to stay", async () => {
  const html = await (await fetch(`${origin}/visit`)).text()

  assert.match(html, /中壢火車站步行約 5 分鐘/)
  assert.match(html, /國光客運中壢總站旁/)
  assert.match(html, /"@type":"FAQPage"/)
  assert.match(html, /公休公告/)
  assert(hrefsFrom(html).has("/breakfast"))
  assert.match(html, /插座/)
  assert.match(html, /不限時/)
  assert.match(html, /無低消/)
})

test("group enquiries and breakfast pickups lead to the right channels", async () => {
  const meeting = await (await fetch(`${origin}/meeting`)).text()
  const breakfast = await (await fetch(`${origin}/breakfast`)).text()
  const main = (html) => html.match(/<main\b[^>]*>(.*?)<\/main>/s)[1]
  const roomLinks = hrefsFrom(main(meeting))
  assert(roomLinks.has("tel:+886-3-422-6209"))
  assert(roomLinks.has("https://line.me/R/ti/p/@925tnupb"))
  assert(!hrefsFrom(meeting).has(expectedLinks.reserve))
  assert(main(meeting).replaceAll("<!-- -->", "").includes(`${site.capacity} 人`))
  assert.match(main(meeting), /電視/)
  const menu = main(breakfast).replaceAll("<!-- -->", "")
  assert(menu.includes(`${site.morning.opens}–${site.morning.closes}`))
  assert(menu.includes(site.morning.pickup))
  assert(menu.includes(`${site.morning.price} 元起`))
  assert(hrefsFrom(main(breakfast)).has("https://mai-coffee-breakfast.blackbean4096.chatgpt.site/"))
  assert(menu.includes(`${site.morning.price + site.morning.latteUpgrade + site.morning.creamCheese} 元`))
})

test("the coffee page leads with in-store drip bags before the bean list and the gift box", async () => {
  const html = await (await fetch(`${origin}/coffee`)).text()
  const home = await (await fetch(origin)).text()

  assert.match(html, /向晴/)
  assert.match(html, /<section id="drip"[^>]*aria-labelledby="drip-title"/)
  assert(html.indexOf('aria-labelledby="drip-title"') < html.indexOf('aria-labelledby="beans-title"'))
  const drip = html.match(/<section [^>]*aria-labelledby="drip-title"[^>]*>(.*?)<\/section>/s)?.[1]
  assert.ok(drip && hrefsFrom(drip).has(expectedLinks.dripShop))
  assert(drip.includes(site.coffee.drip.made))
  assert.match(drip, /蝦皮濾掛 10 入・藝妓或百韻，(?:<\/span><span>)?和店內節慶組合不同/)
  assert(hrefsFrom(home).has("/coffee#drip"))
  assert(home.includes(site.coffee.drip.made))
  assert.match(html, /聖誕禮盒/)
  assert.doesNotMatch(html, /AI 生成情境示意/)
})

test("responses include the conservative security baseline", async () => {
  const response = await fetch(origin)

  assert.equal(response.headers.get("x-content-type-options"), "nosniff")
  assert.equal(response.headers.get("x-frame-options"), "DENY")
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin")
  assert.equal(response.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()")
})

test("the region endpoint never shares decisions through caches or exposes a country", async () => {
  for (const [country, analytics] of [["TW", true], ["DE", false], ["US", true], ["XX", false], [null, false]]) {
    const response = await fetch(`${origin}/api/analytics/region`, {
      headers: country ? { "x-vercel-ip-country": country } : {},
    })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get("cache-control"), "private, no-store")
    assert.equal(response.headers.get("set-cookie"), null)
    assert.deepEqual(await response.json(), { analytics })
  }
})
