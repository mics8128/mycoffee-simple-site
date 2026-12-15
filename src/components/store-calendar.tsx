"use client"

import { useState, useSyncExternalStore } from "react"

import { closureDates, site } from "@/config/site"

import {
  formatDate,
  monthOf,
  monthWeeks,
  msUntilTaipeiMidnight,
  taipeiToday,
  upcomingClosures,
  weekdayIndexes,
  weekdayLabels,
  weekdayNames,
  weekdayOf,
} from "./store-calendar-model"

import "./store-calendar.css"

const { open, closed } = site.hours
const weekly = weekdayIndexes(closed.days)
const hasWeekly = weekly.size > 0
const special = new Set(closureDates)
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
  const hours = open.find((h) => (h.days as readonly string[]).includes(weekdayNames[weekdayOf(today)]))
  return hours ? `今天營業 ${hours.display}` : `今天${closed.display}`
}

export function StoreCalendar() {
  // 伺服器與 hydration 時為 null：固定時段先輸出成靜態 HTML，依日期變動的部分只在用戶端算，避免建置日期過期與 hydration mismatch。
  const today = useSyncExternalStore(subscribeToTaipeiDate, taipeiToday, () => null)
  const upcoming = today ? upcomingClosures(closureDates, today) : []

  return (
    <section id="calendar" className="store-calendar page-shell" aria-labelledby="calendar-title">
      <h2 id="calendar-title">營業行事曆與公休公告</h2>

      <div className="sc-layout">
        <div className="sc-notices">
          {today && (
            <p className="sc-status">
              {formatDate(today, today)}・{todayStatus(today)}
            </p>
          )}
          <p className="sc-hours">{open.map((h) => `${h.label} ${h.display}`).join("・")}</p>
          <h3>公休公告</h3>
          {(hasWeekly || upcoming.length > 0) && (
            <ul>
              {hasWeekly && (
                <li>
                  每{closed.label}固定{closed.display}
                </li>
              )}
              {today &&
                upcoming.map((date) => (
                  <li key={date}>
                    {formatDate(date, today)}
                    {date === today ? "（今天）" : ""}特殊{specialLabel}
                  </li>
                ))}
            </ul>
          )}
          {today && upcoming.length === 0 && <p className="sc-empty">目前沒有{hasWeekly ? "特殊店休" : "公休"}公告。</p>}
          <noscript>
            <p className="sc-empty">特殊店休與月曆需要開啟 JavaScript 才會顯示。</p>
          </noscript>
        </div>

        {today && <MonthView today={today} />}
      </div>
    </section>
  )
}

function MonthView({ today }: { today: string }) {
  const [offset, setOffset] = useState(0)
  const { year, month } = monthOf(today, offset)

  return (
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
                    {d.closure && <span className="sc-tag">{d.closure === "special" ? specialLabel : closed.display}</span>}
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
    </div>
  )
}
