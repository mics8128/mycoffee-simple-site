import type { Metadata } from "next"
import Image from "next/image"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const { beans, drip, gift, sizes, storeDripBox } = site.coffee
const title = `咖啡豆與濾掛｜中壢現磨濾掛、咖啡豆、${gift.shortName}・買咖啡 MyCoffee`
const description = `買咖啡 MyCoffee 的濾掛咖啡${drip.made}，蝦皮 ${drip.shopCount} 入有${drip.shopPicks.map((p) => p.name).join("、")}兩種口味。中壢門市也賣咖啡豆（${sizes.join("、")}），淺焙帶柑橘花香，深焙有可可焦糖。${gift.name} ${gift.tiers.map((t) => t.price).join("／")} 元，${gift.orderBy} 前店內或 LINE 預訂。`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coffee" },
  openGraph: { title, description, url: "/coffee", images: ["/coffee/drip-bags-real.webp"] },
}

const structuredData = pageGraph("WebPage", "/coffee", title, description)

export default function CoffeePage() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="story-hero page-shell" aria-labelledby="coffee-page-title">
          <p className="section-label">咖啡豆與濾掛</p>
          <h1 id="coffee-page-title">把店裡那杯咖啡的味道，<br />帶回家。</h1>
          <p className="story-lead">
            在店裡喝到喜歡的那支豆子，可以直接在中壢門市買回家：咖啡豆有 {sizes.join(" 與 ")}；濾掛{drip.made}，一包一杯。不確定選哪支，跟店員說說你平常怎麼喝，我們幫你挑。
          </p>
          <a className="text-link story-jump" href="#drip">挑濾掛口味</a>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <section id="drip" className="drip page-shell" aria-labelledby="drip-title">
          <div className="drip-head">
            <p className="section-label">濾掛咖啡</p>
            <h2 id="drip-title">{drip.made}。</h2>
            <p className="drip-lead">
              家裡沒有磨豆機也沒關係。我們在店裡把豆子磨好、做成濾掛，你只要撕開、掛上杯子、倒熱水。
            </p>
          </div>
          <figure className="drip-photo image-frame">
            <Image
              src="/coffee/drip-bags-real.webp"
              alt="三款買咖啡濾掛咖啡包：義式、藝妓、納蘭荷，包裝貼有買咖啡標籤"
              fill
              sizes="(max-width: 680px) 100vw, 40vw"
            />
            <p className="drip-stamp" aria-hidden="true">{drip.stamp.map((line) => <span key={line}>{line}</span>)}</p>
          </figure>
          <div className="drip-body">
            <ol className="drip-steps" aria-label="從店裡到你的杯子">
              <li><strong>店裡磨豆</strong><span>磨豆機一轉，整間店都是咖啡香。</span></li>
              <li><strong>回家拆袋</strong><span>撕開那一下，先聞到咖啡粉的香氣。</span></li>
              <li><strong>注水</strong><span>熱水分幾次慢慢注，香氣跟著熱氣冒上來。</span></li>
            </ol>
            <div className="drip-pick">
              <h3>蝦皮 {drip.shopCount} 入，挑一種口味</h3>
              <ul>
                {drip.shopPicks.map((p) => (
                  <li key={p.name}><strong>{p.name}</strong><span>{p.taste}</span></li>
                ))}
              </ul>
              <ExternalLink className="action action--primary" href={site.links.dripShop}>線上買濾掛</ExternalLink>
              <p className="shop-note">{site.dripShopNote.map((phrase) => <span key={phrase}>{phrase}</span>)}</p>
            </div>
            <p className="drip-store">
              想多試幾種，來門市買：可以單包買，或選 {storeDripBox} 包裝、口味隨機搭配的「風味典藏」濾掛盒。送禮另有固定組合的<a href="#gift">{gift.name}</a>。
            </p>
          </div>
        </section>

        <section className="story-promises page-shell" aria-labelledby="beans-title">
          <p className="section-label">目前的豆子</p>
          <h2 id="beans-title">{beans.length} 支豆子，清爽的、濃郁的都有。</h2>
          <ul>
            {beans.map((b) => (
              <li key={b.name}>
                <h3>{b.name}｜{b.roast}</h3>
                <p><strong>{b.notes}</strong></p>
                <p>{b.about}</p>
              </li>
            ))}
          </ul>
          <p className="story-lead">
            豆單隨季節調整，價格和現貨以門市與 <ExternalLink href={site.links.menu}>iCHEF 菜單</ExternalLink>為準。買豆時可以請店員幫你磨好。
          </p>
        </section>

        <section id="gift" className="space page-shell" aria-labelledby="gift-title">
          <figure className="space-image image-frame">
            <Image
              src="/coffee/drip-box-real.webp"
              alt="貼有買咖啡標籤的牛皮紙盒，標示中央東路 52 號"
              fill
              sizes="(max-width: 720px) 100vw, 45vw"
            />
          </figure>
          <div className="space-copy">
            <p className="section-label">{gift.name}</p>
            <h2 id="gift-title">交換禮物、送同事，送一盒濾掛。</h2>
            <p>每盒 {gift.perBox} 包濾掛，{gift.tiers.length} 種組合：</p>
            <ul>
              {gift.tiers.map((t) => (
                <li key={t.name}>
                  <strong>{t.name} {t.price} 元</strong>（{t.taste}）：{t.mix}
                </li>
              ))}
            </ul>
            <p>
              {gift.orderBy} 前到店或用 LINE 預訂，需先付清或付訂金，{gift.pickupFrom} 起取貨。也可以寄送，滿 {gift.freeShippingOver} 元免運，未滿運費另計。
            </p>
            <p>企業團購 {gift.bulk}，{gift.bulkCutoff} 截單。{gift.orderBy} 之後，現場有貨就賣。</p>
            <div className="visit-actions visit-actions--compact">
              <ExternalLink className="action action--primary" href={site.links.line}>LINE 預訂禮盒</ExternalLink>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <JsonLd data={structuredData} />
    </div>
  )
}
