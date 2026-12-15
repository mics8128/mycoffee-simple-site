import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { StoreCalendar } from "@/components/store-calendar"
import { pageGraph, site, visitFaqs } from "@/config/site"

import "../home.css"

const title = "中壢車站附近咖啡廳｜交通、讀書與筆電座位｜買咖啡 MyCoffee"
const description = `${site.access.walk}，買咖啡 MyCoffee 在${site.access.landmark}。有插座座位，目前不限時、無低消，假日或人多時以現場公告為準。營業時間、公休行事曆、平日早餐預訂和包廂洽詢方式都在這頁。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/visit" },
  openGraph: { title, description, url: "/visit", images: ["/opengraph-image.jpg"] },
}

const stay = [
  { title: "一個人來讀書", body: "點一杯飲料就能坐下來看書，目前不限時、無低消。假日或人多時若有調整，以現場公告為準。" },
  { title: "帶筆電寫報告", body: "桌面放得下筆電和筆記本。插座座位不保留，想充電，進門先問店員哪裡還有空位。" },
  {
    title: "約朋友聚會或開會",
    body: <>包廂坐得下 {site.capacity} 人，附電視，不走一般訂位。日期、人數和費用請看<Link href="/meeting">{site.capacity} 人包廂洽詢</Link>。</>,
  },
]

const structuredData = pageGraph("WebPage", "/visit", title, description, {
  "@type": "FAQPage",
  "@id": `${site.origin}/visit#faq`,
  mainEntity: visitFaqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
})

export default function VisitPage() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="story-hero page-shell" aria-labelledby="visit-page-title">
          <p className="section-label">交通與來店指南</p>
          <h1 id="visit-page-title">從中壢火車站，<br />走路約 5 分鐘。</h1>
          <p className="story-lead">
            店在{site.address.display}，就在{site.access.landmark}，搭火車或國光客運都能走過來。
          </p>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <section className="space page-shell" aria-labelledby="access-title">
          <figure className="space-image image-frame">
            <Image
              src="/brand/counter-real-aisle.webp"
              alt="買咖啡店內橘色吧台、座位與入口動線"
              fill
              sizes="(max-width: 720px) 100vw, 45vw"
            />
          </figure>
          <div className="space-copy">
            <p className="section-label">地址與交通</p>
            <h2 id="access-title">怎麼走、幾點開</h2>
            <p>
              搭火車到中壢站，或搭國光客運到中壢總站，下車後用 Google 地圖搜尋「買咖啡 MyCoffee」看步行路線。營業時間與公休日，看下方<a href="#calendar">營業行事曆</a>。
            </p>
            <p>
              平日早餐 {site.morning.opens}–{site.morning.closes} 供應，週末 {site.hours.open[1].opens} 開門、沒有早餐時段。趕著搭車？可以先預訂<Link href="/breakfast">平日早餐</Link>，最早 {site.morning.pickup} 到店取餐。
            </p>
            <address className="visit-details">
              <div>
                <ExternalLink href={site.links.maps}>Google 地圖導航</ExternalLink>
                <a href={`tel:${site.telephone}`}>{site.displayPhone}</a>
                <ExternalLink href={site.links.reserve}>線上訂位（一般座位）</ExternalLink>
                <ExternalLink href={site.links.line}>LINE 詢問</ExternalLink>
              </div>
            </address>
          </div>
        </section>

        <StoreCalendar />

        <section className="story-promises page-shell" aria-labelledby="stay-title">
          <p className="section-label">座位與包廂</p>
          <h2 id="stay-title">一個人、帶筆電或一群人，怎麼坐？</h2>
          <ul>
            {stay.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="faq page-shell" aria-labelledby="visit-faq-title">
          <p className="section-label">常見問題</p>
          <h2 id="visit-faq-title">來店前，大家常問的事。</h2>
          <div className="faq-list">
            {visitFaqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="visit page-shell" aria-labelledby="visit-cta-title">
          <div>
            <p className="section-label">出發吧</p>
            <h2 id="visit-cta-title">先看菜單，或直接導航過來。</h2>
          </div>
          <div className="visit-actions-panel">
            <div className="visit-actions visit-actions--compact">
              <ExternalLink className="action action--primary" href={site.links.menu}>查看最新菜單</ExternalLink>
              <ExternalLink className="action action--secondary" href={site.links.maps}>導航到店</ExternalLink>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <JsonLd data={structuredData} />
    </div>
  )
}
