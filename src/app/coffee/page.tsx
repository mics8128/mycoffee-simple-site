import type { Metadata } from "next"
import Image from "next/image"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const { beans, gift, sizes, storeDripBox } = site.coffee
const title = `咖啡豆與濾掛｜中壢買咖啡豆、${gift.shortName}・買咖啡 MyCoffee`
const description = `買咖啡 MyCoffee 中壢門市有咖啡豆（${sizes.join("、")}）和濾掛咖啡，淺焙帶柑橘花香，深焙有可可焦糖。${gift.name} ${gift.tiers.map((t) => t.price).join("／")} 元，${gift.orderBy} 前店內或 LINE 預訂。`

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
            在店裡喝到喜歡的那支豆子，可以直接在中壢門市買回家：咖啡豆有 {sizes.join(" 與 ")}，也有一包一杯的濾掛。不確定選哪支，跟店員說說你平常怎麼喝，我們幫你挑。
          </p>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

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

        <section className="space page-shell" aria-labelledby="drip-title">
          <figure className="space-image image-frame">
            <Image
              src="/coffee/drip-bags-real.webp"
              alt="三款買咖啡濾掛咖啡包：義式、藝妓、納蘭荷，包裝貼有買咖啡標籤"
              fill
              sizes="(max-width: 720px) 100vw, 45vw"
            />
          </figure>
          <div className="space-copy">
            <p className="section-label">濾掛咖啡</p>
            <h2 id="drip-title">一包一杯，熱水沖下去就好。</h2>
            <p>
              在辦公室、宿舍或出差的旅館，沒有磨豆機也能喝到店裡的豆子。可以單包買、幾包一起買，或選 {storeDripBox} 包裝、口味隨機搭配的「風味典藏」濾掛盒。
            </p>
            <div className="drip-shop">
              <ExternalLink className="action action--primary" href={site.links.dripShop}>線上買濾掛</ExternalLink>
              <p className="shop-note">{site.dripShopNote.join("")}</p>
            </div>
          </div>
        </section>

        <section className="space page-shell" aria-labelledby="gift-title">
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
