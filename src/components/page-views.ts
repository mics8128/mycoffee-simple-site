import type { site } from "@/config/site"

type GoogleTag = (...args: unknown[]) => void

const publicPages = ["/", "/coffee", "/visit", "/story", "/links", "/meeting", "/breakfast"]

async function regionAllowsAnalytics() {
  try {
    const response = await fetch("/api/analytics/region", {
      mode: "same-origin",
      redirect: "error",
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok || (await response.json())?.analytics !== true) return false
    if (document.readyState !== "complete") {
      const { promise, resolve } = Promise.withResolvers<Event>()
      window.addEventListener("load", resolve, { once: true })
      await promise
    }
    return true
  } catch {
    // Network errors, timeouts (including the body), and invalid JSON all mean off.
    return false
  }
}

function cleanReferrer() {
  if (!document.referrer) return ""
  const url = new URL(document.referrer)
  if (url.origin === location.origin && !publicPages.includes(url.pathname)) return ""
  return url.origin + url.pathname
}

// The tag checks this before automatic events, including during a history change.
// Never replace an existing preference; a later external write takes ownership.
function guardPrivatePaths(key: string) {
  if (key in window) return
  Object.defineProperty(window, key, {
    configurable: true,
    get: () => !publicPages.includes(location.pathname),
    set(value) {
      Object.defineProperty(window, key, { value, writable: true, configurable: true })
    },
  })
}

function loadTag(id: string) {
  const dataLayer: IArguments[] = []
  const gtag: GoogleTag = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag consumes Arguments objects, not arrays.
    dataLayer.push(arguments)
  }
  Object.assign(window, { dataLayer, gtag })
  const script = document.createElement("script")
  script.async = true
  script.fetchPriority = "low"
  script.referrerPolicy = "no-referrer"
  script.crossOrigin = "anonymous"
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.append(script)
  return gtag
}

function trackClicks(gtag: GoogleTag, disable: string, { links, telephone }: typeof site) {
  const actions = new Map<string, [string, string]>([
    [links.maps, ["directions_click", "google_maps"]],
    [links.dripShop, ["shop_click", "shopee"]],
    [links.line, ["line_click", "line"]],
    [`tel:${telephone}`, ["phone_click", "phone"]],
    [links.reserve, ["reservation_click", "ichef_reserve"]],
    [links.menu, ["menu_click", "ichef_menu"]],
    [links.breakfast, ["breakfast_order_click", "breakfast"]],
    [links.ubereats, ["delivery_click", "ubereats"]],
    [links.foodpanda, ["delivery_click", "foodpanda"]],
  ])

  // Native click covers Enter as well as pointer activation. Bind once with the tag.
  window.addEventListener("click", (event) => {
    const path = location.pathname
    if (event.defaultPrevented || !publicPages.includes(path) || Reflect.get(window, disable)) return
    if (!(event.target instanceof Element)) return
    const href = event.target.closest("a[href]")?.getAttribute("href")
    const action = href && actions.get(href)
    if (!action) return
    const [name, destination] = action
    gtag("event", name, { destination, source_page: path, page_location: location.origin + path })
  }, { passive: true })
}

// One gate and one tag per document, including rapid navigations before load.
export function createPageTracker(id: string | undefined, config: typeof site) {
  let gtag: GoogleTag | undefined
  let ready: Promise<boolean> | undefined
  let previous: string | undefined
  const disable = `ga-disable-${id}`

  return async function track(path: string) {
    if (!id || !/^G-[A-Z0-9]{10}$/.test(id) || previous === path) return
    const from = previous
    previous = path
    if (!publicPages.includes(path) || Reflect.get(window, disable)) return

    const fields = {
      page_location: location.origin + path,
      page_referrer: from === undefined ? cleanReferrer() : publicPages.includes(from) ? location.origin + from : "",
      page_title: document.title,
    }
    ready ??= regionAllowsAnalytics()
    if (!(await ready) || !publicPages.includes(location.pathname) || Reflect.get(window, disable)) return

    if (!gtag) {
      guardPrivatePaths(disable)
      gtag = loadTag(id)
      // `js` can emit a view before `config`. Set safe defaults before either runs.
      // A config-scoped URL would override later navigation updates.
      gtag("set", {
        ...fields,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      })
      gtag("js", new Date())
      gtag("config", id, { send_page_view: false })
      trackClicks(gtag, disable, config)
    } else {
      gtag("set", fields)
    }
    gtag("event", "page_view", fields)
  }
}
