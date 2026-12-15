import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const title = `中壢火車站附近咖啡廳包廂｜${site.capacity} 人聚會、開會・買咖啡 MyCoffee`
const description = `${site.access.walk}，${site.brandName} 有一間坐得下 ${site.capacity} 人、附電視的包廂，可以聚會或開小型會議。包廂洽詢請來電 ${site.displayPhone} 或傳 LINE，告訴我們日期和人數，再確認設備與費用。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/meeting" },
  openGraph: { title, description, url: "/meeting", images: ["/opengraph-image.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.jpg"] },
}

const faqs = [
  {
    q: `包廂坐得下 ${site.capacity} 個人嗎？`,
    a: `坐得下。包廂可容納 ${site.capacity} 人，朋友聚會、家庭聚餐或當會議室都可以。`,
  },
  {
    q: "想用電視放簡報，要帶什麼？",
    a: "洽詢時先告訴我們你會帶哪一種電腦或手機，店員會在你來店前確認連接方式，以及要自備哪些設備。",
  },
  {
    q: "包廂費用怎麼算？",
    a: "依當次安排計算。告訴我們日期、起訖時間、人數和餐飲需求，店員會說明費用。",
  },
  {
    q: "怎麼確認那天有沒有空？",
    a: `請打 ${site.displayPhone} 或傳 LINE，說要洽詢包廂，跟店員確認那天的空檔。包廂不走一般線上訂位，以店員回覆為準。`,
  },
]

const structuredData = pageGraph("WebPage", "/meeting", title, description, {
  "@type": "FAQPage",
  "@id": `${site.origin}/meeting#faq`,
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
})

export default function MeetingPage() {
  return (
    <div className="counter-home">
      <SiteHeader />
      <main id="main-content">
        <section className="hero page-shell" aria-labelledby="meeting-title">
          <div className="hero-copy">
            <p className="hero-kicker">{site.access.walk}</p>
            <h1 id="meeting-title">{site.capacity} 人包廂，<br />聚會或開會。</h1>
            <p className="story-lead">
              包廂附電視。包廂不走一般訂位，請來電或傳 LINE 告訴我們日期、時段和人數，再一起確認設備與費用。
            </p>
            <div className="visit-actions">
              <ExternalLink className="action action--primary" href={site.links.line}>LINE 詢問包廂</ExternalLink>
              <a className="action action--secondary" href={`tel:${site.telephone}`}>打電話詢問</a>
            </div>
            <p className="shop-note">門市電話：{site.displayPhone}</p>
          </div>
          <figure className="hero-image image-frame">
            <Image
              src="/images/store-01.jpg"
              alt="買咖啡店內靠牆的圓桌、藍色座椅與走道"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 680px) 100vw, (max-width: 1280px) 54vw, 660px"
            />
            <figcaption className="scene-note">店內一般座位區，非包廂</figcaption>
          </figure>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <section className="everyday page-shell" aria-labelledby="inquiry-title">
          <div>
            <p className="section-label">包廂詢問範例</p>
            <h2 id="inquiry-title">不知道怎麼開口？可以這樣問。</h2>
          </div>
          <p>「想問下週三下午兩點到四點，包廂還有空嗎？我們有 10 個人，想用筆電放簡報。請問要帶什麼線？包廂和餐飲費用怎麼算？」</p>
          <ExternalLink className="text-link" href={site.links.line}>用 LINE 問時段</ExternalLink>
        </section>

        <section id="faq" className="faq page-shell" aria-labelledby="meeting-faq-title">
          <h2 id="meeting-faq-title">包廂洽詢常見問題</h2>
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
            <h2 id="location-title">約在{site.address.street}。</h2>
            <p className="visit-service-note">約在平日早上？先看看<Link href="/breakfast">早餐怎麼搭配</Link>。</p>
          </div>
          <div className="visit-actions visit-actions--compact">
            <ExternalLink className="action action--primary" href={site.links.maps}>導航到店</ExternalLink>
            <Link className="action action--secondary" href="/visit">交通與來店</Link>
          </div>
        </section>
      </main>
      <SiteFooter hideReservation />
      <JsonLd data={structuredData} />
    </div>
  )
}
