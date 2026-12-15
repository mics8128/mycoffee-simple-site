import { faqs, hoursSummary, site, visitFaqs } from "@/config/site"

export const dynamic = "force-static"

// llms.txt (https://llmstxt.org): plain-Markdown brand facts for AI search and assistants.
export function GET() {
  const body = `# ${site.brandName}

> ${site.description}

- 正式名稱：${site.businessName}
- 也稱：${site.alternateNames.join("、")}
- 前身：迪麥便利商店、法市咖啡（與買咖啡同一店面，中央東路 52 號）
- 地址：${site.address.display}（郵遞區號 ${site.address.postalCode}）
- 交通：${site.access.walk}，${site.access.landmark}
- 電話：${site.displayPhone}
- 營業時間：${hoursSummary}。特殊公休日見營業行事曆：${site.origin}${site.calendarUrl}
- 早餐：${site.breakfast}
- 早餐預訂：取餐時間自 ${site.morning.pickup} 起。在 LINE 按下傳送，收到店家回覆確認後才算預訂完成。
- 餐飲：精品半手沖、美式與拿鐵等義式咖啡、茶飲；貝果、佛卡夏、甜點；品項與價格以 iCHEF 菜單為準
- 咖啡豆與濾掛：濾掛咖啡${site.coffee.drip.made}；門市販售咖啡豆（${site.coffee.sizes.join("、")}）、單包濾掛與 ${site.coffee.storeDripBox} 包入、口味隨機的風味典藏濾掛盒；${site.dripShopNote.join("")}
- 服務：內用、外帶；${site.ordering}${site.delivery}
- 讀書與工作：有大桌面和插座座位，目前不限時、無低消，以現場公告為準。插座座位不保留。
- 包廂與會議：一間可容納 ${site.capacity} 人的包廂，附電視。請先透過電話或 LINE 確認日期、人數與費用；一般線上訂位不代表已預訂包廂。

## 品牌故事

${site.story}

## 常見問題

${[...faqs, ...visitFaqs].map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## 連結

- [官方網站](${site.origin}/)
- [品牌故事](${site.origin}/story)
- [交通與來店指南](${site.origin}/visit)
- [${site.capacity} 人包廂與會議空間](${site.origin}/meeting)
- [平日早餐與預訂方式](${site.origin}/breakfast)
- [咖啡豆與濾掛](${site.origin}/coffee)
- [所有連結](${site.origin}/links)
- [最新菜單（iCHEF）](${site.links.menu})
- [線上訂位（iCHEF）](${site.links.reserve})
- [早餐預訂（${site.morning.price} 元起，LINE 預訂取餐）](${site.links.breakfast})
- [Google 地圖商家頁](${site.links.maps})
- [LINE 官方帳號](${site.links.line})
- [Instagram](${site.links.instagram})
- [Facebook](${site.links.facebook})
- [Threads](${site.links.threads})
- [Uber Eats](${site.links.ubereats})
- [foodpanda](${site.links.foodpanda})
`

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
