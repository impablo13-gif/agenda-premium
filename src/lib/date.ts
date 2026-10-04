import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday as fnsIsToday,
  isBefore,
  addDays,
} from "date-fns"
import { es } from "date-fns/locale"

export const DATE_FMT = "yyyy-MM-dd"

export function toDateKey(date: Date): string {
  return format(date, DATE_FMT)
}

export function fromDateKey(key: string): Date {
  return parseISO(key)
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function isToday(key: string): boolean {
  return fnsIsToday(fromDateKey(key))
}

export function isPast(key: string): boolean {
  return isBefore(fromDateKey(key), fromDateKey(todayKey()))
}

export function weekRange(date: Date, weekStartsOn: 0 | 1) {
  const start = startOfWeek(date, { weekStartsOn })
  const end = endOfWeek(date, { weekStartsOn })
  return { start, end, days: eachDayOfInterval({ start, end }) }
}

export function monthGrid(date: Date, weekStartsOn: 0 | 1) {
  const monthStart = startOfMonth(date)
  const monthEnd = endOfMonth(date)
  const gridStart = startOfWeek(monthStart, { weekStartsOn })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn })
  return eachDayOfInterval({ start: gridStart, end: gridEnd })
}

export function formatHuman(date: Date, pattern: string): string {
  return format(date, pattern, { locale: es })
}

export function formatTime(iso: string, timeFormat: "12h" | "24h"): string {
  return format(parseISO(iso), timeFormat === "24h" ? "HH:mm" : "h:mm a")
}

export { isSameDay, addDays }
