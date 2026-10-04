import { useEffect, useRef } from "react"
import { parseISO, differenceInMinutes } from "date-fns"
import type { Task, CalendarEvent, UserProfile } from "../types"
import { fireNotification } from "../lib/notifications"
import { todayKey } from "../lib/date"

const CHECK_INTERVAL_MS = 60_000
const UPCOMING_WINDOW_MIN = 10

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

      for (const event of events) {
        if (event.allDay) continue
        const start = parseISO(event.start)
        const minutesUntil = differenceInMinutes(start, now)
        const key = `event:${event.id}:${event.start}`
        if (minutesUntil >= 0 && minutesUntil <= UPCOMING_WINDOW_MIN && !firedRef.current.has(key)) {
          firedRef.current.add(key)
          fireNotification(event.title, `Empieza en ${Math.max(minutesUntil, 0)} min`)
        }
      }

      for (const task of tasks) {
        if (task.done || task.dueDate !== today) continue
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
