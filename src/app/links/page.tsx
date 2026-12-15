import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { site } from "@/config/site"

import "./links.css"

const title = "買咖啡 MyCoffee 連結｜LINE、早餐預訂、菜單、訂位與導航"
const description = `買咖啡 MyCoffee（中壢${site.address.street}）常用連結：LINE 洽詢、平日早餐預訂（${site.morning.price} 元起）、iCHEF 菜單與外帶、一般訂位、Google 地圖導航、營業行事曆、蝦皮濾掛，以及 Instagram、Facebook、Threads。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/links" },
  openGraph: { title, description, url: "/links", images: ["/opengraph-image.jpg"] },
}

// Stroke icons in lucide style (24×24); no icon dependency installed.
const icons = {
  line: (
    <>
      <path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9l-.6 2.6c-.1.4.3.7.7.5 2.1-1.2 6.4-3.9 8.5-6.5 1.3-1.3 2.1-2.9 2.1-4.5 0-4.4-4.5-8-10-8z" />
      <path d="M7 9v4h2M11 9v4M13.5 13V9l3 4V9" />
    </>
  ),
  order: (
    <>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  drip: (
    <>
      <path d="M5 3h14l-1 3 1 12-1 3H6l-1-3L6 6zM6 6h12M5 18h14" />
      <path d="M12 9c-1.2 1.5-2 2.6-2 3.7a2 2 0 0 0 4 0C14 11.6 13.2 10.5 12 9z" />
    </>
  ),
  breakfast: (
    <>
      <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" />
      <path d="M6 2v2M10 2v2M14 2v2" />
    </>
  ),
  reserve: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
    </>
  ),
  maps: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  ),
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  threads: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </>
  ),
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

const actions = [
  { icon: "maps", label: "導航到店", note: site.address.display, href: site.links.maps, tone: "accent" },
  { icon: "calendar", label: "營業時間與公休", note: "看營業行事曆與公休公告", href: site.calendarUrl },
  { icon: "drip", label: "線上買濾掛", note: site.dripShopNote.join(""), href: site.links.dripShop },
  { icon: "line", label: "加入 LINE 好友", note: "問包廂、訂禮盒，傳訊息給我們", href: site.links.line, tone: "line" },
  { icon: "breakfast", label: "預訂平日早餐", note: `${site.morning.price} 元起，最早 ${site.morning.pickup} 取餐`, href: site.links.breakfast, tone: "morning" },
  { icon: "order", label: "看菜單與外帶", note: "品項與供應時間以 iCHEF 為準", href: site.links.menu },
  { icon: "reserve", label: "線上訂位", note: "一般座位；包廂請來電或 LINE", href: site.links.reserve },
  { icon: "phone", label: "打電話給我們", note: site.displayPhone, href: `tel:${site.telephone}` },
] as const

const socials = [
  { icon: "instagram", label: "Instagram", href: site.links.instagram },
  { icon: "facebook", label: "Facebook", href: site.links.facebook },
  { icon: "threads", label: "Threads", href: site.links.threads },
] as const

export default function LinksPage() {
  return (
    <main className="links-page">
      <div className="links-card">
        <div className="links-cover">
          <Image src="/brand/counter-real-aisle.webp" alt="買咖啡店內橘色吧台" fill preload sizes="30rem" />
        </div>

        <header className="links-profile">
          <Image className="links-avatar" src="/brand/mycoffee-mark.png" alt="" width={96} height={96} />
          <h1>{site.brandName}</h1>
          <p className="links-handle">@mycoffeetaiwan</p>
          <p className="links-bio">{site.access.walk}的咖啡輕食店。</p>
        </header>

        <nav className="links-socials" aria-label="社群">
          {socials.map((s) => (
            <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
              <Icon name={s.icon} />
            </a>
          ))}
        </nav>

        <ul className="links-list">
          {actions.map((a) => (
            <li key={a.icon}>
              <a
                className="links-button"
                data-tone={"tone" in a ? a.tone : undefined}
                href={a.href}
                {...(a.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="links-icon"><Icon name={a.icon} /></span>
                <span className="links-text">
                  <strong>{a.label}</strong>
                  <small>{a.note}</small>
                </span>
                <span className="links-arrow"><Icon name="arrow" /></span>
              </a>
            </li>
          ))}
          {socials.map((s) => (
            <li key={s.icon}>
              <a className="links-button" href={s.href} target="_blank" rel="noopener noreferrer">
                <span className="links-icon"><Icon name={s.icon} /></span>
                <span className="links-text">
                  <strong>{s.label}</strong>
                  <small>@mycoffeetaiwan</small>
                </span>
                <span className="links-arrow"><Icon name="arrow" /></span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="links-footer">
          <nav aria-label="來店資訊">
            <Link href="/visit">交通與來店</Link>
            <Link href="/breakfast">平日早餐</Link>
            <Link href="/meeting">{site.capacity} 人包廂洽詢</Link>
          </nav>
          <nav aria-label="網站資訊">
            <Link href="/">mycoffeetaiwan.com</Link>
            {/* Plain <a>: a full page load keeps the privacy page out of any document that already loaded GA. */}
            <a href="/privacy">隱私權說明</a>
          </nav>
        </footer>
      </div>
    </main>
  )
}
