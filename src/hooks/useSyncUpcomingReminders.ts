import { useEffect, useRef } from "react"
import { doc, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { computeEventUpcomingReminders, computeTaskUpcomingReminders } from "../lib/precomputeReminders"
import type { CalendarEvent, Task } from "../types"

/**
 * Precomputes the push Worker's lookahead window for recurring
 * tasks/events (see lib/precomputeReminders.ts) and writes it to
 * Firestore. Runs this exactly once per app load, not on every
 * tasks/events update — it deliberately does NOT react to further
 * changes in this session, both to avoid a write → snapshot → recompute
 * → write loop and because a 30-day window doesn't need per-keystroke
 * freshness. Editing a recurring reminder takes effect the next time the
 * app loads.
 */
export function useSyncUpcomingReminders(uid: string | undefined, tasks: Task[], events: CalendarEvent[]) {
  const ranRef = useRef(false)

  useEffect(() => {
    if (!uid || ranRef.current) return
    if (tasks.length === 0 && events.length === 0) return
    ranRef.current = true

    for (const task of tasks) {
      if (!task.recurrence || !task.reminderTime) continue
      const next = computeTaskUpcomingReminders(task)
      const current = task.upcomingReminders ?? []
      if (JSON.stringify(next) !== JSON.stringify(current)) {
        updateDoc(doc(db, "users", uid, "tasks", task.id), { upcomingReminders: next }).catch(() => {})
      }
    }

    for (const event of events) {
      if (!event.recurrence || event.allDay) continue
      const next = computeEventUpcomingReminders(event)
      const current = event.upcomingReminders ?? []
      if (JSON.stringify(next) !== JSON.stringify(current)) {
        updateDoc(doc(db, "users", uid, "events", event.id), { upcomingReminders: next }).catch(() => {})
      }
    }
    // tasks/events ARE in the dep array so this effect gets a chance to
    // run once real data has loaded in (it's [] on the very first render,
    // before Firestore's snapshot arrives) — but ranRef makes every
    // invocation after the first a cheap no-op, which is what actually
    // prevents the write → snapshot → recompute → write loop, not the
    // dependency list.
  }, [uid, tasks, events])
}
