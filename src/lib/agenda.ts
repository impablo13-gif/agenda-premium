import type { CalendarEvent, Task } from "../types"
import { occursOnDate, shiftDateTimeToDay } from "./recurrence"
import { toDateKey } from "./date"
import { parseISO } from "date-fns"

export function tasksForDate(tasks: Task[], dateKey: string): Task[] {
  return tasks.filter((t) => {
    if (t.recurrence) return occursOnDate(t.recurrence, dateKey)
    return t.dueDate === dateKey
  })
}

export interface EventOccurrence {
  event: CalendarEvent
  start: string
  end: string
}

export function eventsForDate(events: CalendarEvent[], dateKey: string): EventOccurrence[] {
  const result: EventOccurrence[] = []
  for (const event of events) {
    if (event.recurrence) {
      if (occursOnDate(event.recurrence, dateKey)) {
        result.push({
          event,
          start: shiftDateTimeToDay(event.start, dateKey),
          end: shiftDateTimeToDay(event.end, dateKey),
        })
      }
    } else if (toDateKey(parseISO(event.start)) === dateKey) {
      result.push({ event, start: event.start, end: event.end })
    }
  }
  return result.sort((a, b) => a.start.localeCompare(b.start))
}

export function hasAnyItem(tasks: Task[], events: CalendarEvent[], dateKey: string): boolean {
  return tasksForDate(tasks, dateKey).length > 0 || eventsForDate(events, dateKey).length > 0
}
