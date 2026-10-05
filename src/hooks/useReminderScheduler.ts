import { useEffect, useRef } from "react"
import { differenceInMinutes, parseISO } from "date-fns"
import type { Task, CalendarEvent, UserProfile } from "../types"
import { fireNotification } from "../lib/notifications"
import { tasksForDate, eventsForDate } from "../lib/agenda"
import { todayKey } from "../lib/date"

const CHECK_INTERVAL_MS = 60_000
const UPCOMING_WINDOW_MIN = 10
// A task's reminderTime is a bare "HH:mm" (recomputed for *today* even on a
// recurring task, since reminderAt only holds the original instant) — fire
// within this window after it passes, same tolerance the push Worker uses
// for its due-window, so the two layers behave consistently.
const REMINDER_WINDOW_MIN = 10

export function useReminderScheduler(
  tasks: Task[],
  events: CalendarEvent[],
  profile: UserProfile | null,
) {
  const firedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!profile?.notificationsEnabled) return

    function check() {
      const now = new Date()
      const today = todayKey()

      for (const occ of eventsForDate(events, today)) {
        if (occ.event.allDay) continue
        const start = parseISO(occ.start)
        const minutesUntil = differenceInMinutes(start, now)
        const key = `event:${occ.event.id}:${occ.start}`
        if (minutesUntil >= 0 && minutesUntil <= UPCOMING_WINDOW_MIN && !firedRef.current.has(key)) {
          firedRef.current.add(key)
          fireNotification(occ.event.title, `Empieza en ${Math.max(minutesUntil, 0)} min`)
        }
      }

      for (const task of tasksForDate(tasks, today)) {
        const isDone = task.recurrence ? task.completedDates.includes(today) : task.done
        if (isDone) continue

        if (task.reminderTime) {
          // Recompute *today's* instant for this time-of-day — reminderAt
          // only holds the instant for the occurrence it was set on, which
          // is wrong for every later occurrence of a recurring task.
          const reminderToday = new Date(`${today}T${task.reminderTime}:00`)
          const minutesSince = differenceInMinutes(now, reminderToday)
          const key = `task-timed:${task.id}:${today}`
          if (minutesSince >= 0 && minutesSince <= REMINDER_WINDOW_MIN && !firedRef.current.has(key)) {
            firedRef.current.add(key)
            fireNotification(task.title, "Toca para verla en tu agenda.")
          }
          continue
        }

        // No specific time set: a once-a-day gentle nudge that this is on
        // today's list, same as before this field existed.
        const key = `task:${task.id}:${today}`
        if (!firedRef.current.has(key)) {
          firedRef.current.add(key)
          fireNotification("Tarea de hoy", task.title)
        }
      }
    }

    check()
    const id = window.setInterval(check, CHECK_INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [tasks, events, profile?.notificationsEnabled])
}
