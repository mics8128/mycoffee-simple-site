"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { createPageTracker } from "./page-views"

const track = createPageTracker(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID)

export function Analytics() {
  const path = usePathname()
  useEffect(() => { void track(path) }, [path])
  return null
}
