"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { site } from "@/config/site"

import { createPageTracker } from "./page-views"

const track = createPageTracker(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, site)

export function Analytics() {
  const path = usePathname()
  useEffect(() => { void track(path) }, [path])
  return null
}
