"use client"

import { useState, useSyncExternalStore } from "react"

import { closureDates, site } from "@/config/site"

import {
  closedWeekdays,
  formatDate,
  monthOf,
  monthWeeks,
  msUntilTaipeiMidnight,
  taipeiToday,
  upcomingClosures,
  weekdayLabels,
  weekdayNames,
  weekdayOf,
} from "./store-calendar-model"

import "./store-calendar.css"

const weekly = closedWeekdays(site.hours.open.flatMap((h) => h.days))
const special = new Set(closureDates)
const closedLabel = site.hours.closed.display
const specialLabel = "店休"

// 跨午夜（或分頁從休眠回來）時重新取台北日期。
function subscribeToTaipeiDate(onChange: () => void) {
  let timer = 0
  const arm = () => {
    timer = window.setTimeout(() => {
      onChange()
      arm()
    }, msUntilTaipeiMidnight() + 1000)
  }
  arm()
  document.addEventListener("visibilitychange", onChange)
  return () => {
    clearTimeout(timer)
    document.removeEventListener("visibilitychange", onChange)
  }
}

function todayStatus(today: string) {
  if (special.has(today)) return `今天${specialLabel}`
  const hours = site.hours.open.find((h) => (h.days as readonly string[]).includes(weekdayNames[weekdayOf(today)]))
  return hours ? `今天營業 ${hours.display}` : `今天${site.hours.closed.label}${closedLabel}`
}

export function StoreCalendar() {
  // 伺服器與 hydration 時為 null，避免靜態建置日期過期與 hydration mismatch。
  const today = useSyncExternalStore(subscribeToTaipeiDate, () => taipeiToday(), () => null)
  const [offset, setOffset] = useState(0)

  return (
    <section id="calendar" className="store-calendar page-shell" aria-labelledby="calendar-title">
      <h2 id="calendar-title">營業行事曆與公休公告</h2>

      {today ? <CalendarBody today={today} offset={offset} setOffset={setOffset} /> : <p className="sc-status">行事曆載入中…</p>}
    </section>
  )
}

function CalendarBody({ today, offset, setOffset }: { today: string; offset: number; setOffset: (n: number) => void }) {
  const { year, month } = monthOf(today, offset)
  const upcoming = upcomingClosures(closureDates, today)

  return (
    <div className="sc-layout">
      <div className="sc-notices">
        <p className="sc-status">
          {formatDate(today, today)}・{todayStatus(today)}
        </p>
        <p className="sc-hours">{site.hours.open.map((h) => `${h.label} ${h.display}`).join("・")}</p>
        <h3>公休公告</h3>
        <ul>
          <li>
            每{site.hours.closed.label}固定{closedLabel}
          </li>
          {upcoming.map((date) => (
            <li key={date}>
              {formatDate(date, today)}
              {date === today ? "（今天）" : ""}特殊{specialLabel}
            </li>
          ))}
        </ul>
        {upcoming.length === 0 && <p className="sc-empty">目前沒有特殊店休公告。</p>}
      </div>

      <div className="sc-month">
        <div className="sc-toolbar">
          <button type="button" onClick={() => setOffset(offset - 1)}>
            <span aria-hidden="true">‹</span> 上個月
          </button>
          <h3 id="calendar-month" aria-live="polite">
            {year} 年 {month} 月
          </h3>
          <button type="button" onClick={() => setOffset(offset + 1)}>
            下個月 <span aria-hidden="true">›</span>
          </button>
        </div>
        <button type="button" className="sc-today-button" onClick={() => setOffset(0)} disabled={offset === 0}>
          回今天
        </button>

        <table className="sc-grid" aria-labelledby="calendar-month">
          <thead>
            <tr>
              {weekdayLabels.map((label) => (
                <th key={label} scope="col">
                  <abbr title={`星期${label}`}>{label}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(year, month, today, weekly, special).map((week, i) => (
              <tr key={i}>
                {week.map((d, j) =>
                  d ? (
                    <td
                      key={d.date}
                      className={d.closure ? `sc-closed sc-closed--${d.closure}` : undefined}
                      aria-current={d.isToday ? "date" : undefined}
                    >
                      <time dateTime={d.date}>{d.day}</time>
                      {d.closure && <span className="sc-tag">{d.closure === "special" ? specialLabel : closedLabel}</span>}
                      {d.isToday && <span className="sc-tag sc-tag--today">今天</span>}
                    </td>
                  ) : (
                    <td key={`pad-${j}`} aria-hidden="true" />
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <p className="sc-legend">
          {closedLabel}＝每{site.hours.closed.label}固定{closedLabel}；{specialLabel}＝特殊{specialLabel}；粗框＝今天
        </p>
      </div>
    </div>
  )
}
