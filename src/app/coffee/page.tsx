import type { Metadata } from "next"
import Image from "next/image"

import { ExternalLink, JsonLd, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { pageGraph, site } from "@/config/site"

import "../home.css"

const title = "咖啡豆與濾掛｜中壢買咖啡豆、聖誕濾掛禮盒・買咖啡 MyCoffee"
const description =
  "買咖啡 MyCoffee 中壢門市有咖啡豆（100g、半磅）和濾掛咖啡，淺焙帶柑橘花香，深焙有可可焦糖。2026 聖誕濾掛禮盒 199／299／399 元，12/20 前店內或 LINE 預訂。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/coffee" },
  openGraph: { title, description, url: "/coffee", images: ["/coffee/drip-bags-real.webp"] },
}

// Bean names, roast and flavour notes: ops/menu-data/coffee-beans-2026-11-26.json in the MyCoffee ops repo.
const beans = [
  { name: "向晴", roast: "偏淺焙", notes: "柑橘・藍莓・白花", about: "衣索比亞三重奏，水洗＋日曬。明亮、果香，適合想喝清爽一點的早晨。" },
  { name: "百韻", roast: "淺中焙", notes: "可可・堅果・焦糖", about: "巴西、衣索比亞、尼加拉瓜、印尼四國拼配，水洗。濃郁順口，黑咖啡或加奶都好。" },
  { name: "耶加雪菲", roast: "淺中焙", notes: "花香・柑橘・茶感", about: "清爽、花香，喝起來像一杯有咖啡香的花茶。" },
  { name: "水洗藝妓", roast: "淺中焙", notes: "牡丹花・葡萄柚・檸檬", about: "花香與柑橘的酸甜，適合慢慢喝、等它變溫的時候。" },
  { name: "花香瑰夏", roast: "淺焙", notes: "花香・甜橙", about: "衣索比亞，水洗。輕盈的花香與甜橙感。" },
  { name: "納蘭荷", roast: "深焙", notes: "甜感・堅果・焦糖", about: "香甜順口，不太酸，喜歡厚實口感的人可以從這支開始。" },
  { name: "極品義式", roast: "中焙", notes: "巧克力・堅果・焦糖", about: "店裡美式與拿鐵的日常用豆，濃郁、穩定。" },
]

const giftTiers = [
  { name: "經典", price: 199, mix: "極品義式 5 包＋百韻 5 包", taste: "濃郁順口" },
  { name: "精選", price: 299, mix: "百韻 5 包＋耶加雪菲或向晴 5 包", taste: "一濃一亮" },
  { name: "臻選", price: 399, mix: "水洗藝妓或花香瑰夏 5 包＋耶加雪菲或向晴 5 包", taste: "花香柑橘" },
]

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
            在店裡喝到喜歡的那支豆子，可以直接在中壢門市買回家：咖啡豆有 100g 與半磅，也有一包一杯的濾掛。不確定選哪支，跟店員說說你平常怎麼喝，我們幫你挑。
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
              在辦公室、宿舍或出差的旅館，沒有磨豆機也能喝到店裡的豆子。可以單包買、幾包一起買，或選 10 包裝、口味隨機搭配的「風味典藏」濾掛盒。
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
            <p className="section-label">2026 聖誕禮盒</p>
            <h2 id="gift-title">交換禮物、送同事，送一盒濾掛。</h2>
            <p>每盒 10 包濾掛，三種組合：</p>
            <ul>
              {giftTiers.map((t) => (
                <li key={t.name}>
                  <strong>{t.name} {t.price} 元</strong>（{t.taste}）：{t.mix}
                </li>
              ))}
            </ul>
            <p>
              12/20 前到店或用 LINE 預訂，需先付清或付訂金，12/15 起取貨。也可以寄送，滿 1,500 元免運，未滿運費另計。
            </p>
            <p>企業團購 10 盒 95 折、20 盒 9 折，12/15 截單。12/20 之後，現場有貨就賣。</p>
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
