// Single source for store facts that change: edit here, every page, llms.txt and JSON-LD follow.
const ordering = "可直接跟店員點餐，也可掃碼，依個人習慣選擇。"

const week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const
type Day = (typeof week)[number]

// Consecutive runs read 週二～五 / 週六日; gaps join with 、 (週一、三); no days → "".
function dayLabel(days: readonly Day[]) {
  const runs: number[][] = []
  week.forEach((d, i) => {
    if (!days.includes(d)) return
    const run = runs.at(-1)
    if (run && run.at(-1) === i - 1) run.push(i)
    else runs.push([i])
  })
  const zh = (i: number) => "一二三四五六日"[i]
  const parts = runs.map((r) =>
    r.length === 1 ? zh(r[0]) : r.length === 2 ? zh(r[0]) + zh(r[1]) : `${zh(r[0])}～${zh(r[r.length - 1])}`)
  return parts.length ? `週${parts.join("、")}` : ""
}

// Regular weekly hours; days not listed here are the weekly closing days (none listed → no weekly closure shown).
const openHours: { days: readonly Day[]; opens: string; closes: string }[] = [
  { days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" },
  { days: ["Saturday", "Sunday"], opens: "10:00", closes: "18:00" },
]
const closedDays = week.filter((d) => !openHours.some((h) => h.days.includes(d)))

// Special full-day closures (YYYY-MM-DD): the /visit calendar and JSON-LD read only this list.
export const closureDates: readonly string[] = ["2026-12-20", "2027-01-01"]

// Weekday breakfast set.
const morning = {
  days: ["Tuesday", "Wednesday", "Thursday", "Friday"] as readonly Day[],
  opens: "08:00",
  closes: "11:00",
  // Earliest pickup for LINE pre-orders.
  pickup: "08:10",
  price: 49,
  drinks: ["咖啡", "豆漿", "蘋果汁"],
  mains: ["甜甜圈", "原味貝果"],
  latteUpgrade: 20,
  creamCheese: 20,
}

const capacity = 15

// Beans and the current gift box. Bean notes: ops/menu-data/coffee-beans-2026-11-26.json in the MyCoffee ops repo.
const coffee = {
  sizes: ["100g", "半磅"],
  // In-store 風味典藏 random box; the Shopee listing is a different product (see dripShopNote).
  storeDripBox: 10,
  // Confirmed by the shop: drip bags are ground and made in-store every day. Edit only here.
  // Do not extend to roast date, same-day shipping, made-to-order or sealing claims.
  drip: {
    made: "每天在中壢門市現場磨豆製作",
    stamp: ["每天", "店內現磨"],
    // Shopee 10-pack flavours. 藝妓 stays at the floral-citrus profile 水洗藝妓 and 花香瑰夏 share,
    // because the listing does not say which 藝妓 it is; 百韻 follows the bean list below.
    shopCount: 10,
    shopPicks: [
      { name: "藝妓", taste: "花香、柑橘調，明亮的酸甜" },
      { name: "百韻", taste: "可可、堅果、焦糖，濃郁順口，黑咖啡或加奶都好" },
    ],
  },
  beans: [
    { name: "向晴", roast: "偏淺焙", notes: "柑橘・藍莓・白花", about: "衣索比亞三重奏，水洗＋日曬。明亮、果香，適合想喝清爽一點的早晨。" },
    { name: "百韻", roast: "淺中焙", notes: "可可・堅果・焦糖", about: "巴西、衣索比亞、尼加拉瓜、印尼四國拼配，水洗。濃郁順口，黑咖啡或加奶都好。" },
    { name: "耶加雪菲", roast: "淺中焙", notes: "花香・柑橘・茶感", about: "清爽、花香，喝起來像一杯有咖啡香的花茶。" },
    { name: "水洗藝妓", roast: "淺中焙", notes: "牡丹花・葡萄柚・檸檬", about: "花香與柑橘的酸甜，適合慢慢喝、等它變溫的時候。" },
    { name: "花香瑰夏", roast: "淺焙", notes: "花香・甜橙", about: "衣索比亞，水洗。輕盈的花香與甜橙感。" },
    { name: "納蘭荷", roast: "深焙", notes: "甜感・堅果・焦糖", about: "香甜順口，不太酸，喜歡厚實口感的人可以從這支開始。" },
    { name: "極品義式", roast: "中焙", notes: "巧克力・堅果・焦糖", about: "店裡美式與拿鐵的日常用豆，濃郁、穩定。" },
  ],
  // Seasonal gift box; dates are the promotion's own M/D wording.
  gift: {
    name: "2026 聖誕禮盒",
    shortName: "聖誕濾掛禮盒",
    perBox: 10,
    tiers: [
      { name: "經典", price: 199, mix: "極品義式 5 包＋百韻 5 包", taste: "濃郁順口" },
      { name: "精選", price: 299, mix: "百韻 5 包＋耶加雪菲或向晴 5 包", taste: "一濃一亮" },
      { name: "臻選", price: 399, mix: "水洗藝妓或花香瑰夏 5 包＋耶加雪菲或向晴 5 包", taste: "花香柑橘" },
    ],
    orderBy: "12/20",
    pickupFrom: "12/15",
    freeShippingOver: "1,500",
    bulk: "10 盒 95 折、20 盒 9 折",
    bulkCutoff: "12/15",
  },
}

export const site = {
  brandName: "買咖啡 MyCoffee",
  businessName: "買咖啡 MyCoffee | 咖啡輕食",
  alternateNames: ["買咖啡", "MyCoffee", "MyCoffee Taiwan", "mycoffeetaiwan"],
  title: `買咖啡 MyCoffee｜中壢咖啡廳・咖啡輕食、早餐與 ${capacity} 人包廂`,
  description:
    `中壢火車站步行約 5 分鐘的咖啡廳，位於桃園市中壢區中央東路 52 號。精品半手沖、義式咖啡、平日 ${morning.price} 元起早餐與貝果輕食。${ordering}座位寬敞，另有 ${capacity} 人包廂可聚會、開會。`,
  story: "買咖啡 MyCoffee 所在的桃園市中壢區中央東路 52 號，同一個店面前後掛過三塊招牌，店址沒變過。最早是迪麥便利商店，當年隔壁是新生補習班；據店家回憶，那時便利商店還買不到關東煮，迪麥是最早把關東煮搬進便利商店的，那鍋關東煮是當時學生的最愛。後來同一個店面開了咖啡廳法市咖啡，約二十年前賣起風靡一時的榛果咖啡。現在叫買咖啡 MyCoffee，地板還是當年便利商店的磁磚；店裡賣時下流行的各種烘焙咖啡豆，用店家自己研發的半自動沖煮方法，保留手沖的層次，也讓口感更一致。中壢火車站步行約 5 分鐘。",
  ordering,
  slogan: "跟店員點餐或掃碼都可以，想聊聊就聊聊。",
  origin: "https://mycoffeetaiwan.com",
  telephone: "+886-3-422-6209",
  displayPhone: "03 422 6209",
  address: {
    display: "桃園市中壢區中央東路 52 號",
    street: "中央東路 52 號",
    locality: "中壢區",
    region: "桃園市",
    postalCode: "320",
    country: "TW",
  },
  // Walking time: Instagram bio; landmark: printed on the store's own packaging labels.
  access: {
    walk: "中壢火車站步行約 5 分鐘",
    landmark: "國光客運中壢總站旁",
  },
  // OpenStreetMap house node for 中央東路 52 號 (Google Maps pin not machine-readable).
  geo: { latitude: 24.95641, longitude: 121.22529 },
  hours: {
    open: openHours.map((h) => ({ ...h, label: dayLabel(h.days), display: `${h.opens}–${h.closes}` })),
    closed: { label: dayLabel(closedDays), display: "公休", days: closedDays },
  },
  // Opening calendar with special closures; link here instead of writing dates in copy.
  calendarUrl: "/visit#calendar",
  morning: { ...morning, daysLabel: dayLabel(morning.days), total: morning.price + morning.latteUpgrade + morning.creamCheese },
  breakfast: `平日（${dayLabel(morning.days)}）${morning.opens}–${morning.closes}，一杯飲料＋${morning.mains.join("或")}，${morning.price} 元起自由配`,
  capacity,
  coffee,
  delivery: "外送可在 Uber Eats、foodpanda 搜尋「買咖啡」點餐，品項與時段以平台顯示為準。",
  dripShopNote: [`蝦皮濾掛 ${coffee.drip.shopCount} 入・${coffee.drip.shopPicks.map((p) => p.name).join("或")}，`, "和店內節慶組合不同。"],
  links: {
    menu: "https://shop.ichefpos.com/store/139TPDhT/ordering",
    analyticsOptOut: "https://tools.google.com/dlpage/gaoptout?hl=zh-TW",
    reserve: "https://shop.ichefpos.com/store/139TPDhT/reserve",
    // Google Business Profile (CID), so "導航" opens the shop listing rather than a bare address.
    maps: "https://www.google.com/maps?cid=8784052327471450092",
    dripShop: "https://shopee.tw/product/127168336/56422950370",
    instagram: "https://www.instagram.com/mycoffeetaiwan/",
    facebook: "https://www.facebook.com/mycoffeetaiwan/",
    threads: "https://www.threads.com/@mycoffeetaiwan",
    line: "https://line.me/R/ti/p/@925tnupb",
    breakfast: "https://mai-coffee-breakfast.blackbean4096.chatgpt.site/",
    ubereats: "https://www.ubereats.com/tw/store/%E8%B2%B7%E5%92%96%E5%95%A1/zGJgL-JiWiCUIN8tF7EAdg",
    foodpanda: "https://www.foodpanda.com.tw/restaurant/cx7j/mai-ka-pei-mycoffee-cx7j",
  },
} as const

// Display rows shared by every page that shows opening hours.
// The weekly-closed row disappears when every weekday is open.
export const hoursRows = [...site.hours.open, site.hours.closed]
  .filter((r) => r.days.length)
  .map(({ label, display }) => ({ label, display }))

export const hoursSummary = hoursRows.map((r) => `${r.label} ${r.display}`).join("；")

export const cafeSchema = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  "@id": `${site.origin}/#cafe`,
  name: site.businessName,
  alternateName: site.alternateNames,
  description: site.description,
  slogan: site.slogan,
  url: site.origin,
  logo: `${site.origin}/brand/mycoffee-mark.png`,
  image: [`${site.origin}/opengraph-image.jpg`, `${site.origin}/brand/counter-real-aisle.webp`],
  telephone: site.telephone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: { "@type": "GeoCoordinates", ...site.geo },
  hasMap: site.links.maps,
  openingHoursSpecification: site.hours.open.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
  // Closed all day: opens and closes both 00:00 (schema.org convention).
  specialOpeningHoursSpecification: closureDates.map((date) => ({
    "@type": "OpeningHoursSpecification",
    validFrom: date,
    validThrough: date,
    opens: "00:00",
    closes: "00:00",
  })),
  menu: site.links.menu,
  acceptsReservations: true,
  priceRange: "NT$50–200",
  servesCuisine: ["咖啡", "手沖咖啡", "早餐", "貝果", "輕食", "甜點"],
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: `${capacity} 人包廂`, value: true },
    { "@type": "LocationFeatureSpecification", name: "包廂電視（可作會議室）", value: true },
    { "@type": "LocationFeatureSpecification", name: "寬敞座位", value: true },
    { "@type": "LocationFeatureSpecification", name: "插座座位", value: true },
    { "@type": "LocationFeatureSpecification", name: "店員面對面點餐", value: true },
    { "@type": "LocationFeatureSpecification", name: "掃碼點餐", value: true },
  ],
  // Public profiles only; the LINE add-friend link is a contact action, not a profile.
  sameAs: [
    site.links.maps,
    site.links.instagram,
    site.links.facebook,
    site.links.threads,
    site.links.ubereats,
    site.links.foodpanda,
  ],
}

// Page-level JSON-LD: the page entity plus the shared cafe entity it is about.
export function pageGraph(type: string, path: string, name: string, description: string, ...extra: object[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${site.origin}${path}#page`,
        url: `${site.origin}${path}`,
        name,
        description,
        inLanguage: "zh-TW",
        isPartOf: { "@id": `${site.origin}/#website` },
        about: { "@id": `${site.origin}/#cafe` },
      },
      { ...cafeSchema, "@context": undefined },
      ...extra,
    ],
  }
}

export const faqs = [
  {
    q: "買咖啡 MyCoffee 在哪裡？營業時間是？",
    a: `買咖啡位於${site.address.display}，${site.access.walk}、${site.access.landmark}。營業時間與公休公告請看「交通與來店」頁的營業行事曆。`,
  },
  {
    q: "有早餐嗎？",
    a: `有。${site.breakfast}；可以到店點，也可以先用 LINE 預訂、到店取餐。週末沒有早餐自由配，可以點貝果、佛卡夏等輕食。`,
  },
  {
    q: "有手沖咖啡嗎？",
    a: "有精品半手沖，豆子從明亮果香的淺焙到香甜順口的深焙都有，不確定怎麼選，跟店員說說你喜歡的味道就好。也有美式、拿鐵等義式咖啡。",
  },
  {
    q: "可以買咖啡豆或濾掛咖啡嗎？",
    a: `可以。濾掛咖啡${coffee.drip.made}，拆開掛上杯子、熱水注下去就能喝；門市有單包和 ${coffee.storeDripBox} 包裝的風味典藏濾掛盒，蝦皮有 ${coffee.drip.shopCount} 入${coffee.drip.shopPicks.map((p) => p.name).join("或")}。咖啡豆有 ${coffee.sizes.join(" 與 ")} 可選。品項與價格以門市與 iCHEF 菜單為準。`,
  },
  {
    q: "到店怎麼點餐？",
    a: `${ordering}想喝什麼、不確定怎麼選，都可以跟店員聊聊；想先看菜單，也可以瀏覽 iCHEF 公開菜單。`,
  },
  {
    q: "有包廂嗎？可以聚會或開會嗎？",
    a: `有。店內有一間可容納 ${capacity} 人的包廂，提供電視，可以當會議室使用，適合朋友聚會與小型會議。建議先來電或用 LINE 詢問預約。`,
  },
  {
    q: "可以訂位嗎？",
    a: `可以透過 iCHEF 線上訂位，或來電 ${site.displayPhone}、用 LINE 詢問。`,
  },
  {
    q: "買咖啡和迪麥便利商店、法市咖啡有什麼關係？",
    a: "是同一家人的店，三個店名都在中壢中央東路 52 號同一個店面。最早是迪麥便利商店，據店家回憶，當年便利商店還買不到關東煮，迪麥是最早賣起這一鍋的，成了隔壁新生補習班學生的最愛；後來開了法市咖啡，約二十年前賣起風靡一時的榛果咖啡；現在叫買咖啡，地板還是當年便利商店的磁磚。",
  },
  {
    q: "有外帶或外送嗎？",
    a: `店內提供內用與外帶；${site.delivery}`,
  },
] as const

export const visitFaqs = [
  {
    q: "從中壢火車站怎麼走？",
    a: `${site.access.walk}，就在${site.access.landmark}。用 Google 地圖搜尋「買咖啡 MyCoffee」，照步行路線走最準。`,
  },
  {
    q: "可以待多久？有低消嗎？",
    a: "目前不限時、無低消，點一杯飲料就可以慢慢坐。假日或人多時若有調整，以現場公告為準。",
  },
  {
    q: "有插座嗎？適合讀書或用筆電嗎？",
    a: "有插座座位，桌面放得下筆電和書。插座座位不保留，想坐插座旁，進門先問店員哪裡有空位。",
  },
  {
    q: "一個人去會不會尷尬？",
    a: `不會。一個人來喝杯咖啡、吃個貝果再去上班上課，剛剛好。${ordering}`,
  },
  {
    q: "包廂怎麼預約？要包場費嗎？",
    a: `包廂坐得下 ${capacity} 人，附電視。包廂不走一般訂位，請來電 ${site.displayPhone} 或傳 LINE，告訴店員日期、時段、人數和餐飲需求，費用依當次安排說明。`,
  },
] as const
