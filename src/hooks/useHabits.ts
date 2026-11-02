import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { Habit } from "../types"

export type NewHabit = Omit<Habit, "id" | "createdAt" | "order" | "archived">

export function useHabits() {
  const { user } = useAuth()
  const [habits, setHabits] = useState<Habit[]>([])
  const [logs, setLogs] = useState<Record<string, Record<string, number>>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setHabits([])
      setLogs({})
      setLoading(false)
      return
    }
    const habitsQuery = query(collection(db, "users", user.uid, "habits"), orderBy("order", "asc"))
    const unsubHabits = onSnapshot(habitsQuery, (snap) => {
      setHabits(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Habit))
      setLoading(false)
    })
    const unsubLogs = onSnapshot(collection(db, "users", user.uid, "habitLogs"), (snap) => {
      const next: Record<string, Record<string, number>> = {}
      snap.docs.forEach((d) => {
        next[d.id] = (d.data().values as Record<string, number>) ?? {}
      })
      setLogs(next)
    })
    return () => {
      unsubHabits()
      unsubLogs()
    }
  }, [user])

  async function addHabit(habit: NewHabit) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "habits"), {
      ...habit,
      archived: false,
      order: Date.now(),
      createdAt: Date.now(),
    })
  }

  async function updateHabit(id: string, fields: Partial<Habit>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "habits", id), fields)
  }

  async function deleteHabit(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "habits", id))
    await deleteDoc(doc(db, "users", user.uid, "habitLogs", id))
  }

  /** value <= 0 clears the log entry for that date rather than storing a zero. */
  async function setLogValue(habitId: string, dateKey: string, value: number) {
    if (!user) return
    const current = { ...(logs[habitId] ?? {}) }
    if (value <= 0) delete current[dateKey]
    else current[dateKey] = value
    await setDoc(doc(db, "users", user.uid, "habitLogs", habitId), { values: current })
  }

  /** For "check"-type habits: toggles today's (or a given date's) completion. */
  async function toggleHabitDone(habitId: string, dateKey: string) {
    const value = logs[habitId]?.[dateKey] ?? 0
    await setLogValue(habitId, dateKey, value > 0 ? 0 : 1)
  }

  return { habits, logs, loading, addHabit, updateHabit, deleteHabit, setLogValue, toggleHabitDone }
}
