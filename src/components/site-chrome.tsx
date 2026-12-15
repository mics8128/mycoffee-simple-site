import Image from "next/image"
import Link from "next/link"

import { site } from "@/config/site"

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main-content">跳至主要內容</a>
      <header className="site-header page-shell">
        <Link className="brand-lockup" href="/" aria-label="買咖啡 MyCoffee 首頁">
          <Image src="/brand/mycoffee-mark.png" alt="" width={56} height={56} className="brand-mark" />
          <span>
            <strong>{site.brandName}</strong>
            <small>咖啡輕食</small>
          </span>
        </Link>
        <nav className="site-nav" aria-label="頁面導覽">
          <Link href="/story">品牌故事</Link>
          <Link href="/#coffee">咖啡與輕食</Link>
          <Link href="/coffee">咖啡豆與濾掛</Link>
          <Link href="/visit">交通與來店</Link>
        </nav>
      </header>
    </>
  )
}

export function AnalyticsNotice() {
  return (
    <details className="analytics-notice">
      <summary>網站分析與 Cookie 隱私說明</summary>
      <p>在允許使用 Google Analytics 4（GA4）的地區，我們會統計網頁瀏覽量。Google 會收到瀏覽頁面與來源網址（不含查詢參數和頁內標記）、裝置與瀏覽器資訊，並可推估大致地區。</p>
      <p>我們也會統計導流點擊的類別（例如導航、電話或訂位）與來源頁。這些事件不會傳送目標網址或電話號碼。點擊不代表已完成訂位或成交。</p>
      <p>來自歐盟及其適用地區、冰島、挪威、列支敦斯登、英國、瑞士，或無法判斷地區時，本站不載入 Google Analytics。</p>
      <p>Google 會用 _ga 開頭的 Cookie 區分訪客。你可以在瀏覽器封鎖或刪除 Cookie，也可以安裝 <ExternalLink href={site.links.analyticsOptOut}>Google Analytics 停用外掛</ExternalLink>退出統計。</p>
    </details>
  )
}

export function SiteFooter({ hideReservation }: { hideReservation?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner page-shell">
        <div>
          <p className="footer-name">買咖啡 MyCoffee｜咖啡輕食</p>
          <address>{site.address.display}（{site.access.walk}）</address>
        </div>
        <nav aria-label="聯絡與社群">
          <a href={`tel:${site.telephone}`}>{site.displayPhone}</a>
          {!hideReservation && <ExternalLink href={site.links.reserve}>訂位</ExternalLink>}
          <ExternalLink href={site.links.line}>LINE</ExternalLink>
          <ExternalLink href={site.links.instagram}>Instagram</ExternalLink>
          <ExternalLink href={site.links.facebook}>Facebook</ExternalLink>
          <ExternalLink href={site.links.threads}>Threads</ExternalLink>
          <Link href="/story">品牌故事</Link>
          <Link href="/coffee">咖啡豆與濾掛</Link>
          <Link href="/visit">交通與來店</Link>
          <Link href="/breakfast">平日早餐</Link>
          <Link href="/meeting">15 人包廂洽詢</Link>
          <Link href="/links">所有連結</Link>
        </nav>
      </div>
      <div className="page-shell"><AnalyticsNotice /></div>
    </footer>
  )
}

export function ExternalLink({ className, href, children }: { className?: string; href: string; children: React.ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

export function JsonLd({ data }: { data: object }) {
  // `<` escaped so text content can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}
