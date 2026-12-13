type GoogleTag = (...args: unknown[]) => void

const publicPages = ["/", "/coffee", "/visit", "/story", "/links"]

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
  gtag("js", new Date())
  const script = document.createElement("script")
  script.async = true
  script.fetchPriority = "low"
  script.referrerPolicy = "no-referrer"
  script.crossOrigin = "anonymous"
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.append(script)
  return gtag
}

// One gate and one tag per document, including rapid navigations before load.
export function createPageTracker(id: string | undefined) {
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

    const first = !gtag
    if (!gtag) {
      guardPrivatePaths(disable)
      gtag = loadTag(id)
    }
    // Keep automatic events on the same clean URLs; config would override later sets.
    gtag("set", fields)
    if (first) {
      // Enhanced measurement (including history changes) must also be off on the stream.
      gtag("config", id, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      })
    }
    gtag("event", "page_view", fields)
  }
}
