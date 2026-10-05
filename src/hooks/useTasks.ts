import { useEffect, useMemo, useState } from "react"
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
import type { Task } from "../types"

export type NewTask = Omit<
  Task,
  "id" | "createdAt" | "updatedAt" | "completedDates" | "order" | "reminderPushed" | "upcomingReminders"
>

export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setTasks([])
      setLoading(false)
      return
    }
    const q = query(collection(db, "users", user.uid, "tasks"), orderBy("order", "asc"))
    const unsubscribe = onSnapshot(q, (snap) => {
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Task))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function addTask(task: NewTask) {
    if (!user) return
    const now = Date.now()
    await addDoc(collection(db, "users", user.uid, "tasks"), {
      ...task,
      completedDates: [],
      order: now,
      createdAt: now,
      updatedAt: now,
    })
  }

  async function updateTask(id: string, fields: Partial<Task>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "tasks", id), {
      ...fields,
      updatedAt: Date.now(),
    })
  }

  async function deleteTask(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "tasks", id))
  }

  /** For non-recurring tasks, toggles `done`. For recurring tasks, toggles
   *  completion for a specific occurrence date without mutating other
   *  occurrences. */
  async function toggleTaskDone(task: Task, dateKey?: string) {
    if (!task.recurrence) {
      await updateTask(task.id, { done: !task.done })
      return
    }
    const key = dateKey ?? task.dueDate
    if (!key) return
    const isDone = task.completedDates.includes(key)
    const completedDates = isDone
      ? task.completedDates.filter((d) => d !== key)
      : [...task.completedDates, key]
    await updateTask(task.id, { completedDates })
  }

  const sorted = useMemo(() => tasks, [tasks])

  return { tasks: sorted, loading, addTask, updateTask, deleteTask, toggleTaskDone }
}
