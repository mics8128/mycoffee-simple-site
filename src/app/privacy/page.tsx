import type { Metadata } from "next"

import { ExternalLink, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { site } from "@/config/site"

import "../home.css"

const title = "隱私權說明｜網站分析與 Cookie｜買咖啡 MyCoffee"
const description = "買咖啡 MyCoffee 官網怎麼使用 Google Analytics 4：統計哪些頁面、哪些地區不載入、Google 會收到什麼、Cookie 與退出方式，以及點往其他網站時帶出的資訊。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: { title, description, url: "/privacy", images: ["/opengraph-image.jpg"] },
}

// Every statement below mirrors src/components/page-views.ts and src/app/api/analytics/region/route.ts.
export default function PrivacyPage() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="story-hero page-shell" aria-labelledby="privacy-title">
          <p className="section-label">網站分析與 Cookie</p>
          <h1 id="privacy-title">隱私權說明</h1>
          <p className="story-lead">
            這個網站只用 Google Analytics 4（以下簡稱 GA4）了解有多少人看了哪些頁面、點了哪些聯絡方式。以下依網站目前的實際設定說明。
          </p>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <div className="privacy-body page-shell">
          <section aria-labelledby="pages-title">
            <h2 id="pages-title">哪些頁面會統計</h2>
            <ul>
              <li>只統計七個頁面：首頁、品牌故事、交通與來店、15 人包廂洽詢、平日早餐、咖啡豆與濾掛、所有連結。</li>
              <li>這一頁和其他網址不統計，也不會為它們確認地區。</li>
            </ul>
          </section>

          <section aria-labelledby="region-title">
            <h2 id="region-title">先確認地區，再決定是否載入</h2>
            <ul>
              <li>每次開啟網站，瀏覽器會先向本站確認你所在的國家或地區。地區由網站主機 Vercel 依連線的 IP 位址判斷；本站只回覆「可以」或「不可以」，這次確認不帶也不設定 Cookie。</li>
              <li>來自歐盟成員國（包含奧蘭群島與法國海外地區）、冰島、挪威、列支敦斯登、英國、瑞士時，不載入 GA4。</li>
              <li>無法判斷地區、確認失敗或 3 秒內沒有回應時，也不載入 GA4。</li>
              <li>確認可以載入後，會等網頁載入完成才載入 GA4。</li>
            </ul>
          </section>

          <section aria-labelledby="data-title">
            <h2 id="data-title">Google 會收到什麼</h2>
            <ul>
              <li>網頁網址：只有網域和路徑，不含「?」後面的查詢參數和「#」後面的頁內標記。</li>
              <li>來源網址：同樣只有網域和路徑；從本站不統計的網址過來時留空。</li>
              <li>網頁標題，以及 GA4 會收集的裝置與瀏覽器資訊；Google 也可能依 IP 位址推估大致地區。</li>
              <li>本站已關閉 Google 信號與廣告個人化。</li>
            </ul>
          </section>

          <section aria-labelledby="clicks-title">
            <h2 id="clicks-title">點擊連結時</h2>
            <ul>
              <li>點這些連結時，會記錄點擊類別和你在哪一頁點的：導航、蝦皮濾掛、LINE、電話、線上訂位、菜單、早餐預訂、外送（Uber Eats、foodpanda）。</li>
              <li>不會傳送目標網址或電話號碼。Instagram、Facebook、Threads 和站內連結不記錄。</li>
              <li>點擊次數不代表已經到店、訂位或完成購買。</li>
              <li>前往其他網站的連結會在新分頁開啟，且不會把本站網址告訴對方。對方網站怎麼處理你的資料，依各自的隱私說明為準。</li>
            </ul>
          </section>

          <section aria-labelledby="cookie-title">
            <h2 id="cookie-title">Cookie 與退出方式</h2>
            <ul>
              <li>GA4 載入後，Google 會用 _ga 開頭的 Cookie 區分不同訪客。沒有載入 GA4 時，本站不會寫入這些 Cookie。</li>
              <li>在瀏覽器封鎖或刪除 Cookie，GA4 就無法用 Cookie 認出你是同一位訪客。</li>
              <li>想完全退出統計，可以安裝 <ExternalLink href={site.links.analyticsOptOut}>Google Analytics 停用外掛</ExternalLink>。依 Google 說明，安裝後 GA4 不會把你的瀏覽資料傳給 Google Analytics。</li>
              <li>以上設定只對你正在使用的瀏覽器有效。</li>
            </ul>
          </section>

          <p className="privacy-updated">最後更新：2026 年 12 月 15 日</p>
        </div>
      </main>

      <SiteFooter hidePrivacy />
    </div>
  )
}
