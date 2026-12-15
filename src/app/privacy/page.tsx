import type { Metadata } from "next"

import { ExternalLink, SiteFooter, SiteHeader } from "@/components/site-chrome"
import { site } from "@/config/site"

import "../home.css"

const title = "隱私權說明｜買咖啡 MyCoffee"
const description = "買咖啡 MyCoffee 官網如何使用 Google Analytics 與 Cookie，你可以怎麼在瀏覽器管理 Cookie，以及前往外部網站時的說明。"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: { title, description, url: "/privacy", images: ["/opengraph-image.jpg"] },
}

export default function PrivacyPage() {
  return (
    <div className="counter-home">
      <SiteHeader />

      <main id="main-content">
        <section className="story-hero page-shell" aria-labelledby="privacy-title">
          <p className="section-label">網站分析與 Cookie</p>
          <h1 id="privacy-title">隱私權說明</h1>
          <p className="story-lead">
            我們使用 Google Analytics 和 Cookie，了解大家瀏覽了哪些頁面、點了哪些連結，用來改善網站。
          </p>
        </section>

        <div className="counter-fascia" aria-hidden="true">
          <span /><span /><span /><span />
        </div>

        <div className="privacy-body page-shell">
          <section aria-labelledby="cookie-title">
            <h2 id="cookie-title">Cookie 設定</h2>
            <p>
              你可以在瀏覽器設定中封鎖或刪除 Cookie。如果不想被 Google Analytics 統計，可以安裝 Google 提供的 <ExternalLink href={site.links.analyticsOptOut}>Google Analytics 停用外掛</ExternalLink>。這些設定只對你正在使用的瀏覽器有效。
            </p>
          </section>

          <section aria-labelledby="external-title">
            <h2 id="external-title">外部網站</h2>
            <p>
              訂位、點餐、購物、外送、LINE 和社群連結會開啟其他網站。這些網站怎麼處理你的資料，依各自的隱私權政策為準。
            </p>
          </section>

          <p className="privacy-updated">最後更新：2026 年 12 月 15 日</p>
        </div>
      </main>

      <SiteFooter hidePrivacy />
    </div>
  )
}
