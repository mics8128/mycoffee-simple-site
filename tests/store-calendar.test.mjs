import assert from "node:assert/strict"
import { test } from "node:test"

import {
  closedWeekdays,
  formatDate,
  monthOf,
  monthWeeks,
  msUntilTaipeiMidnight,
  taipeiToday,
  upcomingClosures,
} from "../src/components/store-calendar-model.ts"

const weekly = closedWeekdays(["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])

test("today follows Taipei, not UTC, across midnight and year end", () => {
  assert.equal(taipeiToday(Date.parse("2026-12-31T15:59:59Z")), "2026-12-31")
  assert.equal(taipeiToday(Date.parse("2026-12-31T16:00:00Z")), "2027-01-01")
  assert.equal(msUntilTaipeiMidnight(Date.parse("2026-12-31T15:59:59Z")), 1000)
  assert.equal(msUntilTaipeiMidnight(Date.parse("2026-12-31T16:00:00Z")), 86_400_000)
})

test("month navigation crosses years", () => {
  assert.deepEqual(monthOf("2026-12-15", 1), { year: 2027, month: 1 })
  assert.deepEqual(monthOf("2027-01-31", -1), { year: 2026, month: 12 })
  assert.deepEqual(monthOf("2026-01-31", 1), { year: 2026, month: 2 })
})

test("weekly closure is derived from open days", () => {
  assert.deepEqual([...weekly], [1])
})

test("month grid starts on Sunday and marks closures and today", () => {
  const weeks = monthWeeks(2026, 12, "2026-12-15", weekly, new Set(["2026-12-20", "2027-01-01"]))
  const days = weeks.flat()
  assert(weeks.every((w) => w.length === 7))
  assert.equal(days.findIndex(Boolean), 2) // 2026-12-01 is a Tuesday
  assert.equal(days.filter(Boolean).length, 31)
  const byDate = Object.fromEntries(days.filter(Boolean).map((d) => [d.date, d]))
  assert.equal(byDate["2026-12-14"].closure, "weekly")
  assert.equal(byDate["2026-12-20"].closure, "special")
  assert.equal(byDate["2026-12-19"].closure, null)
  assert.deepEqual(days.filter((d) => d?.isToday).map((d) => d.date), ["2026-12-15"])
})

test("closure notices keep today, drop past dates, and sort across months", () => {
  const dates = ["2027-01-01", "2026-12-20", "2026-12-01", "2026-12-20"]
  assert.deepEqual(upcomingClosures(dates, "2026-12-15"), ["2026-12-20", "2027-01-01"])
  assert.deepEqual(upcomingClosures(dates, "2026-12-20"), ["2026-12-20", "2027-01-01"])
  assert.deepEqual(upcomingClosures(dates, "2026-12-21"), ["2027-01-01"])
})

test("dates show the year only when it differs from today", () => {
  assert.equal(formatDate("2026-12-20", "2026-12-15"), "12/20（日）")
  assert.equal(formatDate("2027-01-01", "2026-12-15"), "2027/1/1（五）")
})
