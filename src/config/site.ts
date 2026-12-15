const ordering = "可直接跟店員點餐，也可掃碼，依個人習慣選擇。"

export const site = {
  brandName: "買咖啡 MyCoffee",
  businessName: "買咖啡 MyCoffee | 咖啡輕食",
  alternateNames: ["買咖啡", "MyCoffee", "MyCoffee Taiwan", "mycoffeetaiwan"],
  title: "買咖啡 MyCoffee｜中壢咖啡廳・咖啡輕食、早餐與 15 人包廂",
  description:
    `中壢火車站步行約 5 分鐘的咖啡廳，位於桃園市中壢區中央東路 52 號。精品半手沖、義式咖啡、平日 49 元起早餐與貝果輕食。${ordering}座位寬敞，另有 15 人包廂可聚會、開會。`,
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
    open: [
      {
        label: "週二～五",
        display: "08:00–18:00",
        days: ["Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00",
      },
      {
        label: "週六日",
        display: "10:00–18:00",
        days: ["Saturday", "Sunday"],
        opens: "10:00",
        closes: "18:00",
      },
    ],
    closed: { label: "週一", display: "公休" },
    holidays: {
      label: "12/20、1/1",
      display: "公休",
      dates: ["2026-12-20", "2027-01-01"],
    },
  },
  breakfast: "平日（週二～五）08:00–11:00，一杯飲料＋甜甜圈或貝果，49 元起自由配",
  delivery: "外送可在 Uber Eats、foodpanda 搜尋「買咖啡」點餐，品項與時段以平台顯示為準。",
  dripShopNote: ["蝦皮濾掛 10 入・藝妓或百韻，", "和店內節慶組合不同。"],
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
export const hoursRows = [...site.hours.open, site.hours.closed, site.hours.holidays].map(({ label, display }) => ({
  label,
  display,
}))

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
  specialOpeningHoursSpecification: site.hours.holidays.dates.map((date) => ({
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
    { "@type": "LocationFeatureSpecification", name: "15 人包廂", value: true },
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
    a: `買咖啡位於${site.address.display}，${site.access.walk}、${site.access.landmark}。${hoursSummary}。`,
  },
  {
    q: "有早餐嗎？",
    a: `有。${site.breakfast}；可以到店點，也可以先用 LINE 預訂、到店取餐。週末 10:00 開門，沒有早餐時段，可以點貝果、佛卡夏等輕食。`,
  },
  {
    q: "有手沖咖啡嗎？",
    a: "有精品半手沖，豆子從明亮果香的淺焙到香甜順口的深焙都有，不確定怎麼選，跟店員說說你喜歡的味道就好。也有美式、拿鐵等義式咖啡。",
  },
  {
    q: "可以買咖啡豆或濾掛咖啡嗎？",
    a: "可以。店裡的咖啡豆有 100g 與半磅可選，也有單包濾掛與 10 包裝的濾掛盒，適合自己喝或送人。品項與價格以門市與 iCHEF 菜單為準。",
  },
  {
    q: "到店怎麼點餐？",
    a: `${ordering}想喝什麼、不確定怎麼選，都可以跟店員聊聊；想先看菜單，也可以瀏覽 iCHEF 公開菜單。`,
  },
  {
    q: "有包廂嗎？可以聚會或開會嗎？",
    a: "有。店內有一間可容納 15 人的包廂，提供電視，可以當會議室使用，適合朋友聚會與小型會議。建議先來電或用 LINE 詢問預約。",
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
    a: `包廂坐得下 15 人，附電視。包廂不走一般訂位，請來電 ${site.displayPhone} 或傳 LINE，告訴店員日期、時段、人數和餐飲需求，費用依當次安排說明。`,
  },
  {
    q: "週一有開嗎？",
    a: `週一公休。另外 ${site.hours.holidays.label} 公休；臨時異動請看 Instagram 限時動態。`,
  },
] as const
