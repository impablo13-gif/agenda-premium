import {
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  differenceInCalendarMonths,
  getDay,
  getDate,
  lastDayOfMonth,
  isSameDay,
  parseISO,
  addDays,
} from "date-fns"
import type { Recurrence } from "../types"
import { fromDateKey, toDateKey } from "./date"

/**
 * Known simplification: monthly recurrence anchors to day-of-month and
 * clamps to the last day on shorter months (e.g. the 31st recurs on the
 * 30th/28th in short months) rather than skipping — documented in README
 * as a limitation versus full RFC 5545 recurrence.
 */
export function occursOnDate(recurrence: Recurrence, dateKey: string): boolean {
  const date = fromDateKey(dateKey)
  const start = fromDateKey(recurrence.startDate)

  if (differenceInCalendarDays(date, start) < 0) return false
  if (recurrence.until && differenceInCalendarDays(date, fromDateKey(recurrence.until)) > 0) {
    return false
  }

  switch (recurrence.freq) {
    case "daily": {
      const diff = differenceInCalendarDays(date, start)
      return diff % recurrence.interval === 0
    }
    case "weekly": {
      const diffWeeks = differenceInCalendarWeeks(date, start, { weekStartsOn: 1 })
      if (diffWeeks % recurrence.interval !== 0) return false
      const days = recurrence.byDay && recurrence.byDay.length > 0 ? recurrence.byDay : [getDay(start)]
      return days.includes(getDay(date))
    }
    case "monthly": {
      const diffMonths = differenceInCalendarMonths(date, start)
      if (diffMonths % recurrence.interval !== 0) return false
      const targetDay = getDate(start)
      const lastDay = getDate(lastDayOfMonth(date))
      const effectiveDay = Math.min(targetDay, lastDay)
      return getDate(date) === effectiveDay
    }
    default:
      return false
  }
}

export function occurrencesInRange(
  recurrence: Recurrence,
  rangeStartKey: string,
  rangeEndKey: string,
): string[] {
  const dates: string[] = []
  let cursor = fromDateKey(rangeStartKey)
  const end = fromDateKey(rangeEndKey)
  // Safety bound so a misconfigured recurrence can't loop forever.
  let guard = 0
  while (differenceInCalendarDays(end, cursor) >= 0 && guard < 1000) {
    const key = toDateKey(cursor)
    if (occursOnDate(recurrence, key)) dates.push(key)
    cursor = addDays(cursor, 1)
    guard++
  }
  return dates
}

export function shiftDateTimeToDay(originalIso: string, targetDateKey: string): string {
  const original = parseISO(originalIso)
  const target = fromDateKey(targetDateKey)
  if (isSameDay(original, target)) return originalIso
  const shifted = new Date(target)
  shifted.setHours(original.getHours(), original.getMinutes(), original.getSeconds(), 0)
  return shifted.toISOString()
}
