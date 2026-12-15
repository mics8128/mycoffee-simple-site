import Image from "next/image"
import Link from "next/link"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { cafeSchema, faqs, hoursRows, site } from "@/config/site"

import "./home.css"

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.origin}/#website`,
      url: site.origin,
      name: site.brandName,
      alternateName: site.alternateNames,
      inLanguage: "zh-TW",
      publisher: { "@id": `${site.origin}/#cafe` },
    },
    { ...cafeSchema, "@context": undefined },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
}


export default function Home() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="hero page-shell" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker">中壢咖啡廳・{site.access.walk}</p>
            <h1 id="hero-title">走幾步路，<br />來買咖啡坐坐。</h1>
            <p className="hero-address">{site.address.display}</p>
            <p className="hero-landmark">{site.access.landmark}</p>
            <VisitActions />
            <Hours />
          </div>

          <figure className="hero-image image-frame">
            <Image
              src="/brand/counter-real-aisle.webp"
              alt="買咖啡店內橘色吧台、座位與入口動線"
              fill
              preload
              sizes="(max-width: 720px) 100vw, 56vw"
            />
          </figure>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <section id="story" className="space page-shell" aria-labelledby="story-title">
          <figure className="space-image image-frame">
            <Image
              src="/story/retro-hazelnut-scene.webp"
              alt="復古咖啡館桌上的一杯榛果拿鐵（AI 生成情境示意）"
              fill
              sizes="(max-width: 720px) 100vw, 45vw"
            />
            <figcaption className="scene-note">AI 生成情境示意，非店內實景</figcaption>
          </figure>
          <div className="space-copy">
            <p className="section-label">品牌故事</p>
            <h2 id="story-title">那杯榛果香，<br />來自法市咖啡。</h2>
            <p>
              中央東路 52 號最早是迪麥便利商店。我們記得，當年便利商店還買不到關東煮，最早賣起這一鍋的就是迪麥，成了隔壁新生補習班學生的最愛。後來同一個店面開了法市咖啡，約二十年前賣起風靡一時的榛果咖啡。今天招牌換成買咖啡，地上還是當年那片磁磚。
            </p>
            <Link className="text-link" href="/story">閱讀完整品牌故事</Link>
          </div>
        </section>

        <section id="coffee" className="everyday page-shell" aria-labelledby="everyday-title">
          <div>
            <p className="section-label">日常咖啡與輕食</p>
            <h2 id="everyday-title">不急著選，也不必懂很多。</h2>
          </div>
          <div>
            <p>
              精品半手沖、美式、拿鐵，各種沖煮方式都有。{site.ordering}不知道怎麼選沒關係，跟店員聊聊你喜歡的味道就好。
            </p>
            <p>
              <Link href="/breakfast">平日早餐</Link>{site.morning.price} 元起自由配，供應時段與預訂方式請看早餐頁。貝果、佛卡夏和甜點全天都能點，實際品項請以當日菜單為準。
            </p>
            <p className="everyday-drip">
              想在家喝？濾掛{site.coffee.drip.made}，撕開、掛上杯子、倒熱水就好。
              <Link className="text-link" href="/coffee#drip">挑濾掛口味</Link>
            </p>
            <p className="menu-platform-note">
              iCHEF 公開頁供瀏覽菜單；訂購／付款依門市或該官方頁公告為準。
            </p>
          </div>
          <ExternalLink className="text-link" href={site.links.menu}>查看最新菜單</ExternalLink>
        </section>

        <section className="scenes page-shell" aria-label="咖啡與輕食情境">
          <div className="scenes-grid">
            <figure className="scene-image image-frame">
              <Image
                src="/brand/barista-brand-scene.webp"
                alt="手沖咖啡沖煮的品牌情境圖，非店內實景"
                fill
                sizes="(max-width: 720px) 100vw, 48vw"
              />
            </figure>
            <figure className="scene-image image-frame">
              <Image
                src="/brand/table-brand-scene.webp"
                alt="咖啡、輕食與甜點的品牌情境圖"
                fill
                sizes="(max-width: 720px) 100vw, 48vw"
              />
            </figure>
          </div>
        </section>

        <section id="space" className="space page-shell" aria-labelledby="space-title">
          <figure className="space-image image-frame">
            <Image
              src="/images/store-01.jpg"
              alt="買咖啡中壢店內寬敞的座位與走道"
              fill
              sizes="(max-width: 720px) 100vw, 45vw"
            />
          </figure>
          <div className="space-copy">
            <p className="section-label">空間與包廂</p>
            <h2 id="space-title">來讀書，也來聊天。</h2>
            <p>
              想在中壢車站附近找個地方讀書、用筆電？店裡有大桌面和插座座位，目前不限時。假日或人多時若有調整，以現場公告為準。怎麼走、怎麼選位子，請看<Link href="/visit">交通與來店指南</Link>。
            </p>
            <p>
              店裡另有一間附電視的包廂，適合聚會或開會。想約時間，請看<Link href="/meeting">{site.capacity} 人包廂洽詢</Link>。
            </p>
            <VisitDetails />
          </div>
        </section>

        <section id="faq" className="faq page-shell" aria-labelledby="faq-title">
          <p className="section-label">常見問題</p>
          <h2 id="faq-title">來之前，你可能想知道。</h2>
          <div className="faq-list">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="visit" className="visit page-shell" aria-labelledby="visit-title">
          <div>
            <p className="section-label">來店資訊</p>
            <h2 id="visit-title">{site.address.street}，來喝杯咖啡。</h2>
            <p className="visit-service-note">
              店內提供內用與外帶；外送可在 <ExternalLink href={site.links.ubereats}>Uber Eats</ExternalLink>、<ExternalLink href={site.links.foodpanda}>foodpanda</ExternalLink> 點，也可以來電（<a href={`tel:${site.telephone}`}>{site.displayPhone}</a>）。
            </p>
          </div>
          <div className="visit-actions-panel">
            <Link className="text-link visit-calendar-link" href={site.calendarUrl}>營業行事曆與公休公告</Link>
            <VisitActions />
          </div>
        </section>
      </main>

      <SiteFooter />
      <JsonLd data={structuredData} />
    </div>
  )
}

function Hours() {
  return (
    <dl className="hours" aria-label="營業時間">
      {hoursRows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.display}</dd>
        </div>
      ))}
    </dl>
  )
}

function VisitActions() {
  return (
    <>
      <div className="visit-actions">
        <ExternalLink className="action action--primary" href={site.links.maps}>導航到店</ExternalLink>
        <ExternalLink className="action action--secondary" href={site.links.dripShop}>線上買濾掛</ExternalLink>
      </div>
      <p className="shop-note">{site.dripShopNote.map((phrase) => <span key={phrase}>{phrase}</span>)}</p>
    </>
  )
}

function VisitDetails() {
  return (
    <address className="visit-details">
      <p>{site.address.display}</p>
      <div>
        <a href={`tel:${site.telephone}`}>{site.displayPhone}</a>
        <ExternalLink href={site.links.reserve}>線上訂位</ExternalLink>
        <ExternalLink href={site.links.line}>LINE 詢問包廂</ExternalLink>
      </div>
    </address>
  )
}
