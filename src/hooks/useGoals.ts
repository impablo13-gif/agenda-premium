import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { Goal } from "../types"

export type NewGoal = Omit<Goal, "id" | "order" | "createdAt" | "completedAt" | "status">

export function useGoals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setGoals([])
      setLoading(false)
      return
    }
    const q = query(collection(db, "users", user.uid, "goals"), orderBy("order", "asc"))
    const unsubscribe = onSnapshot(q, (snap) => {
      setGoals(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Goal))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function addGoal(goal: NewGoal) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "goals"), {
      ...goal,
      status: "active",
      order: Date.now(),
      createdAt: Date.now(),
      completedAt: null,
    })
  }

  async function updateGoal(id: string, fields: Partial<Goal>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "goals", id), fields)
  }

  async function deleteGoal(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "goals", id))
  }

  async function setGoalStatus(id: string, status: Goal["status"]) {
    await updateGoal(id, { status, completedAt: status === "done" ? Date.now() : null })
  }

  return { goals, loading, addGoal, updateGoal, deleteGoal, setGoalStatus }
}
