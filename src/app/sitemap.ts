import type { MetadataRoute } from "next"

import { site } from "@/config/site"

// lastModified = date the page content last changed; update it when editing a page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.origin}/`, lastModified: "2026-12-15", changeFrequency: "weekly", priority: 1 },
    { url: `${site.origin}/visit`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.origin}/meeting`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.origin}/breakfast`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.origin}/coffee`, lastModified: "2026-12-13", changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.origin}/story`, lastModified: "2026-12-13", changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.origin}/links`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.5 },
  ]
}
