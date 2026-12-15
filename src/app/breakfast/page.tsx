import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const title = "中壢火車站附近平日早餐 49 元起｜買咖啡 MyCoffee"
const description = `${site.access.walk}。店內早餐供應時間為${site.breakfast}。LINE 預訂最早 08:10 到店取餐，收到店家確認後訂單才成立。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/breakfast" },
  openGraph: { title, description, url: "/breakfast", images: ["/opengraph-image.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.jpg"] },
}

const faqs = [
  {
    q: "早餐換拿鐵或加奶油乳酪，怎麼算？",
    a: "早餐基本組合 49 元，飲料換成拿鐵加 20 元，原味貝果加奶油乳酪也加 20 元。兩項都選就加 40 元。",
  },
  {
    q: "早上 08:00 可以取預訂的早餐嗎？",
    a: "平日週二到週五，店內早餐從 08:00 開始供應。LINE 預訂的取餐時間最早是 08:10。",
  },
  {
    q: "選好餐點，打開 LINE 就訂好了嗎？",
    a: "還差一步。請在 LINE 裡核對餐點、份數和取餐時間，再按「傳送」。收到店家確認後，訂單才成立。",
  },
  {
    q: "沒有預訂，可以到店再選嗎？",
    a: `可以，早餐時段到店再點就好。${site.ordering}`,
  },
  {
    q: "週末也有早餐自由配嗎？",
    a: "早餐自由配限平日週二到週五。週一公休，週六、週日早上 10 點開門，可以點貝果、佛卡夏等輕食。",
  },
]

const structuredData = pageGraph("WebPage", "/breakfast", title, description, {
  "@type": "FAQPage",
  "@id": `${site.origin}/breakfast#faq`,
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
})

export default function BreakfastPage() {
  return (
    <div className="counter-home">
      <SiteHeader />
      <main id="main-content">
        <section className="hero page-shell" aria-labelledby="breakfast-title">
          <div className="hero-copy">
            <p className="hero-kicker">{site.access.walk}</p>
            <h1 id="breakfast-title">平日早餐，<br />先訂再來拿。</h1>
            <p className="story-lead">店內早餐：{site.breakfast}。</p>
            <p className="hero-address">LINE 預訂，最早 08:10 到店取餐。</p>
            <div className="visit-actions">
              <ExternalLink className="action action--primary" href={site.links.breakfast}>預訂早餐</ExternalLink>
              <ExternalLink className="action action--secondary" href={site.links.menu}>查看最新菜單</ExternalLink>
            </div>
            <p className="shop-note">開啟 LINE 後，請再按「傳送」。收到店家確認後，訂單才成立。</p>
            <p className="menu-platform-note">iCHEF 公開頁供瀏覽菜單；訂購／付款依門市或該官方頁公告為準。</p>
          </div>
          <figure className="hero-image image-frame">
            <Image
              src="/brand/counter-real-aisle.webp"
              alt="買咖啡店內的橘色吧台、走道與臨街入口"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 680px) 100vw, (max-width: 1280px) 54vw, 660px"
            />
            <figcaption className="scene-note">中央東路門市吧台</figcaption>
          </figure>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <section className="everyday page-shell" aria-labelledby="pickup-title">
          <div>
            <p className="section-label">早餐自由配</p>
            <h2 id="pickup-title">49 元怎麼搭？</h2>
          </div>
          <p>咖啡、豆漿、蘋果汁選一杯，配一個甜甜圈或原味貝果。想換拿鐵，加 20 元；貝果想抹奶油乳酪，也加 20 元。</p>
          <ExternalLink className="text-link" href={site.links.line}>用 LINE 詢問早餐</ExternalLink>
        </section>

        <section id="faq" className="faq page-shell" aria-labelledby="breakfast-faq-title">
          <h2 id="breakfast-faq-title">早餐自由配常見問題</h2>
          <div className="faq-list">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="visit page-shell" aria-labelledby="location-title">
          <div>
            <p className="section-label">{site.access.landmark}</p>
            <h2 id="location-title">到{site.address.street}取餐。</h2>
            <p className="visit-service-note">想約同事一起開早會？看看<Link href="/meeting">附電視的 15 人包廂</Link>。</p>
          </div>
          <div className="visit-actions visit-actions--compact">
            <ExternalLink className="action action--primary" href={site.links.maps}>導航到店</ExternalLink>
            <Link className="action action--secondary" href="/visit">交通與來店</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <JsonLd data={structuredData} />
    </div>
  )
}
