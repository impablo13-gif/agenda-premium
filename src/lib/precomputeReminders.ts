import { addDays, toDateKey, todayKey } from "./date"
import { occurrencesInRange, shiftDateTimeToDay } from "./recurrence"
import type { CalendarEvent, Task } from "../types"

// How far ahead to precompute. The push Worker can only act on instants
// already in this list (it has no recurrence logic of its own — see
// worker/README.md) — so a user who never opens the app for longer than
// this window goes quiet until they do. 30 days comfortably covers
// anyone opening the app at least monthly.
const WINDOW_DAYS = 30

function windowEnd(): string {
  return toDateKey(addDays(new Date(), WINDOW_DAYS))
}

/** Only meaningful for recurring tasks with a reminderTime set. */
export function computeTaskUpcomingReminders(task: Task): string[] {
  if (!task.recurrence || !task.reminderTime) return []
  const dates = occurrencesInRange(task.recurrence, todayKey(), windowEnd())
  return dates
    .filter((d) => !task.completedDates.includes(d))
    .map((d) => new Date(`${d}T${task.reminderTime}:00`).toISOString())
}

/** Only meaningful for recurring, non-all-day events. */
export function computeEventUpcomingReminders(event: CalendarEvent): string[] {
  if (!event.recurrence || event.allDay) return []
  const dates = occurrencesInRange(event.recurrence, todayKey(), windowEnd())
  return dates.map((d) => shiftDateTimeToDay(event.start, d))
}
