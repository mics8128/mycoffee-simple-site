// 純日期運算，供 StoreCalendar 與測試共用；日期一律為台北 YYYY-MM-DD 字串。
const dayMs = 86_400_000
// 台灣自 1979 年起不實施日光節約時間，固定 UTC+8。
const taipeiOffsetMs = 8 * 3_600_000

export const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const
export const weekdayLabels = ["日", "一", "二", "三", "四", "五", "六"] as const

export type DayClosure = "weekly" | "special" | null

export type CalendarDay = {
  date: string
  day: number
  weekday: number
  closure: DayClosure
  isToday: boolean
}

export function taipeiToday(now = Date.now()) {
  return new Date(now + taipeiOffsetMs).toISOString().slice(0, 10)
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

/** 營業日以外的星期即固定公休。 */
export function closedWeekdays(openDays: readonly string[]) {
  return new Set(weekdayNames.flatMap((name, i) => (openDays.includes(name) ? [] : [i])))
}

export function closureOf(date: string, weekly: ReadonlySet<number>, special: ReadonlySet<string>): DayClosure {
  if (special.has(date)) return "special"
  return weekly.has(weekdayOf(date)) ? "weekly" : null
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
  const cells: (CalendarDay | null)[] = Array(new Date(Date.UTC(year, month - 1, 1)).getUTCDay()).fill(null)
  for (let day = 1; day <= days; day++) {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    cells.push({ date, day, weekday: weekdayOf(date), closure: closureOf(date, weekly, special), isToday: date === today })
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
