// 純日期運算，供 StoreCalendar 與測試共用；日期一律為台北 YYYY-MM-DD 字串。
const dayMs = 86_400_000
// shortcut: 午夜計時假設台北固定 UTC+8（1979 年起無日光節約），若恢復日光節約再改用 Intl 推算。
const taipeiOffsetMs = 8 * 3_600_000
const taipeiDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" })

export const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const
export const weekdayLabels = ["日", "一", "二", "三", "四", "五", "六"] as const

export type DayClosure = "weekly" | "special" | null

export type CalendarDay = {
  date: string
  day: number
  closure: DayClosure
  isToday: boolean
}

export function taipeiToday(now = Date.now()) {
  return taipeiDate.format(now)
}

export function msUntilTaipeiMidnight(now = Date.now()) {
  return dayMs - ((now + taipeiOffsetMs) % dayMs)
}

function utc(date: string) {
  return new Date(`${date}T00:00:00Z`)
}

export function weekdayOf(date: string) {
  return utc(date).getUTCDay()
}

/** 以 date 所在月份為基準，往前後位移 offset 個月。 */
export function monthOf(date: string, offset = 0) {
  const d = utc(date)
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1))
  return { year: first.getUTCFullYear(), month: first.getUTCMonth() + 1 }
}

export function weekdayIndexes(days: readonly string[]) {
  return new Set(days.map((name) => weekdayNames.indexOf(name as (typeof weekdayNames)[number])))
}

/** 日到六排列的月曆，月初前與月底後以 null 補位。 */
export function monthWeeks(
  year: number,
  month: number,
  today: string,
  weekly: ReadonlySet<number>,
  special: ReadonlySet<string>,
) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const cells: (CalendarDay | null)[] = Array(firstWeekday).fill(null)
  for (let day = 1; day <= days; day++) {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    const closure = special.has(date) ? "special" : weekly.has((firstWeekday + day - 1) % 7) ? "weekly" : null
    cells.push({ date, day, closure, isToday: date === today })
  }
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}

/** 今天（含）以後的特殊店休，排序去重；過期日期自動排除。 */
export function upcomingClosures(dates: readonly string[], today: string) {
  return [...new Set(dates)].filter((d) => d >= today).sort()
}

/** 12/20（日）；與今天不同年時加上年份。 */
export function formatDate(date: string, today: string) {
  const [y, m, d] = date.split("-").map(Number)
  const prefix = date.slice(0, 4) === today.slice(0, 4) ? "" : `${y}/`
  return `${prefix}${m}/${d}（${weekdayLabels[weekdayOf(date)]}）`
}
