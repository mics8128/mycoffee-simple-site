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

export function SiteFooter({ hideReservation, hidePrivacy }: { hideReservation?: boolean; hidePrivacy?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner page-shell">
        <div>
          <p className="footer-name">買咖啡 MyCoffee｜咖啡輕食</p>
          <address>{`${site.address.locality}${site.address.street}`}</address>
        </div>
        <nav className="footer-actions" aria-label="聯絡與訂位">
          <a href={`tel:${site.telephone}`}>{`打電話 ${site.displayPhone}`}</a>
          <ExternalLink href={site.links.line}>LINE 詢問</ExternalLink>
          {!hideReservation && <ExternalLink href={site.links.reserve}>線上訂位</ExternalLink>}
        </nav>
        <nav className="footer-more" aria-label="更多">
          <Link href="/links">所有連結</Link>
          {/* Plain <a>: a full page load keeps the privacy page out of any document that already loaded GA. */}
          {!hidePrivacy && <a href="/privacy">隱私權說明</a>}
        </nav>
      </div>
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
