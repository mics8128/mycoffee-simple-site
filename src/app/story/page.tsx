import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const title = "品牌故事｜中壢中央東路 52 號的三塊招牌：迪麥便利商店、法市咖啡、買咖啡 MyCoffee"
const description =
  "中壢中央東路 52 號同一個店面：最早是迪麥便利商店，店家記得那時便利商店還買不到關東煮，迪麥最早賣起這一鍋；後來是法市咖啡，約二十年前賣起風靡一時的榛果咖啡；現在是買咖啡 MyCoffee，地上還是當年的磁磚，咖啡用自己研發的半自動方式沖煮。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/story" },
  openGraph: { title, description, url: "/story", type: "article", images: ["/story/retro-hazelnut-scene.webp"] },
}

const chapters = [
  {
    label: "最早",
    title: "迪麥便利商店的關東煮",
    image: "/story/retro-shop-scene.webp",
    alt: "復古便利商店櫃台與咖啡機（AI 生成情境示意）",
    body: [
      "那時候，52 號掛的是迪麥便利商店的招牌，隔壁就是新生補習班。我們記得，當年走進便利商店，還買不到關東煮。最早把這一鍋搬進便利商店的，就是我們迪麥。",
      "補習班一下課，或是兩堂課中間那段空檔，學生就往隔壁跑。推開門，熱湯的香氣先迎上來。站在鍋前挑個幾樣，再多舀一口湯，邊吹邊喝，等一下那堂課好像也沒那麼難熬了。",
      "那鍋關東煮，是當時學生的最愛。",
      "櫃台旁邊，還擺著一台咖啡機。排隊結帳的時候，關東煮的熱氣裡偶爾會混進一點咖啡香。這家店後來的故事，就是從那台機器接下去的。",
    ],
  },
  {
    label: "約二十年前",
    title: "法市咖啡的榛果咖啡",
    image: "/story/retro-hazelnut-scene.webp",
    alt: "復古咖啡館桌上的一杯榛果拿鐵（AI 生成情境示意）",
    body: [
      "後來，同一扇門換上法市咖啡的招牌，便利商店變成了咖啡廳。",
      "約二十年前，榛果咖啡風靡一時，法市咖啡也賣起了這一杯。杯子還沒到面前，榛果的香氣就先飄過來，甜甜的，帶一點烤堅果的暖。聞著甜，喝起來卻先嚐到一點咖啡的苦。等杯子放回桌上，嘴裡又慢慢透出榛果的甜味。",
      "那幾年經過 52 號門口，飄出來的換成了這股甜香。",
    ],
  },
  {
    label: "現在",
    title: "還是同一扇門",
    body: [
      "現在，這扇門上的招牌是買咖啡 MyCoffee。下次來買咖啡，進門先低頭看看。你腳下踩的，還是當年迪麥便利商店的那片磁磚。",
      "當年下課的學生，就站在這片磁磚上等關東煮。現在店裡賣的，換成了時下流行的各種烘焙咖啡豆，淺焙喝得到明亮的果香，深焙則是醇厚的口感。",
      "我們也去進修各種咖啡沖煮方式，自己研發出一套半自動的沖煮方法，保留手沖的層次，也讓每一杯的口感更一致。我們希望，你今天喝到喜歡的那一杯，下次來，還喝得到。",
      "如果你當年也在這裡等過關東煮，這回不用趕著回去上課了。",
    ],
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
          <h1 id="story-title">同一扇店門，<br />三個年代的香味。</h1>
          <p className="story-lead">
            如果你當年在新生補習班上過課，有人提起中央東路 52 號，你先想到的，可能是補習班隔壁那鍋關東煮。這扇店門前後掛過三塊招牌，店從來沒搬過；每個年代從門口飄出來的香味，倒是各不相同。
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
            <h2 id="visit-title">{site.address.street}，來聊聊吧。</h2>
            <p className="visit-service-note">
              {site.address.display}｜<Link href={site.calendarUrl}>營業時間與公休行事曆</Link>
            </p>
          </div>
          <div className="visit-actions-panel">
            <div className="visit-actions visit-actions--compact">
              <ExternalLink className="action action--primary" href={site.links.maps}>導航到店</ExternalLink>
              <ExternalLink className="action action--secondary" href={site.links.line}>LINE 詢問</ExternalLink>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <JsonLd data={structuredData} />
    </div>
  )
}
