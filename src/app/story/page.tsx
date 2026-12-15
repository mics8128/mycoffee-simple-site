import type { Metadata } from "next"
import Image from "next/image"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { hoursSummary, pageGraph, site } from "@/config/site"

import "../home.css"

const title = "品牌故事｜從迪麥便利商店、法市咖啡到中壢買咖啡 MyCoffee"
const description =
  `買咖啡 MyCoffee 的前身是迪麥便利商店和法市咖啡，約二十年前，法市咖啡賣起當年風靡一時的榛果咖啡。現在的買咖啡在${site.address.display}，${site.access.walk}。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/story" },
  openGraph: { title, description, url: "/story", type: "article", images: ["/story/retro-hazelnut-scene.webp"] },
}

const chapters = [
  {
    label: "最早",
    title: "迪麥便利商店",
    image: "/story/retro-shop-scene.webp",
    alt: "復古便利商店櫃台與咖啡機（AI 生成情境示意）",
    body: ["買咖啡最早是迪麥便利商店，櫃台旁擺著一台咖啡機。"],
  },
  {
    label: "約二十年前",
    title: "法市咖啡的榛果咖啡",
    image: "/story/retro-hazelnut-scene.webp",
    alt: "復古咖啡館桌上的一杯榛果拿鐵（AI 生成情境示意）",
    body: ["後來我們開了咖啡廳「法市咖啡」。約二十年前，店裡賣起當年風靡一時的榛果咖啡。"],
  },
  {
    label: "現在",
    title: "中央東路 52 號的買咖啡",
    body: [`現在的店叫買咖啡 MyCoffee，在${site.address.display}，${site.access.walk}，${site.access.landmark}。`],
  },
]

const structuredData = pageGraph("AboutPage", "/story", title, description)

export default function StoryPage() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="story-hero page-shell" aria-labelledby="story-title">
          <p className="section-label">品牌故事</p>
          <h1 id="story-title">從迪麥便利商店，<br />到中壢的買咖啡。</h1>
          <p className="story-lead">
            迪麥便利商店、法市咖啡，到今天的買咖啡 MyCoffee。店名換過兩次，都是同一家人的店。
          </p>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <ol className="story-chapters page-shell">
          {chapters.map((c) => (
            <li key={c.title} className={c.image ? "story-chapter" : "story-chapter story-chapter--text"}>
              {c.image && (
                <figure className="story-image image-frame">
                  <Image src={c.image} alt={c.alt} fill sizes="(max-width: 720px) 100vw, 45vw" />
                  <figcaption className="scene-note">AI 生成情境示意，非店內實景</figcaption>
                </figure>
              )}
              <div className="story-copy">
                <p className="section-label">{c.label}</p>
                <h2>{c.title}</h2>
                {c.body.map((p) => <p key={p}>{p}</p>)}
              </div>
            </li>
          ))}
        </ol>

        <section className="visit page-shell" aria-labelledby="visit-title">
          <div>
            <p className="section-label">來店資訊</p>
            <h2 id="visit-title">中央東路 52 號，來聊聊吧。</h2>
            <p className="visit-service-note">
              {hoursSummary}｜{site.address.display}
            </p>
          </div>
          <div className="visit-actions-panel">
            <div className="visit-actions visit-actions--compact">
              <ExternalLink className="action action--primary" href={site.links.line}>LINE 詢問包廂</ExternalLink>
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
