import { useEffect, useState } from "react"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { CalendarEvent } from "../types"

export type NewEvent = Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "reminderPushed" | "upcomingReminders">

export function useEvents() {
  const { user } = useAuth()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setEvents([])
      setLoading(false)
      return
    }
    const q = query(collection(db, "users", user.uid, "events"), orderBy("start", "asc"))
    const unsubscribe = onSnapshot(q, (snap) => {
      setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CalendarEvent))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function addEvent(event: NewEvent) {
    if (!user) return
    const now = Date.now()
    await addDoc(collection(db, "users", user.uid, "events"), {
      ...event,
      createdAt: now,
      updatedAt: now,
    })
  }

  async function updateEvent(id: string, fields: Partial<CalendarEvent>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "events", id), {
      ...fields,
      updatedAt: Date.now(),
    })
  }

  async function deleteEvent(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "events", id))
  }

  return { events, loading, addEvent, updateEvent, deleteEvent }
}
