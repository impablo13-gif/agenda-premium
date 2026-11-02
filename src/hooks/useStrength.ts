import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import { emptyRoutine } from "../lib/strength"
import type { Routine, Workout } from "../types"

export type NewWorkout = Omit<Workout, "id" | "createdAt">

export function useStrength() {
  const { user } = useAuth()
  const [routine, setRoutine] = useState<Routine | null>(null)
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setRoutine(null)
      setWorkouts([])
      setLoading(false)
      return
    }
    const routineRef = doc(db, "users", user.uid, "strength", "routine")
    const workoutsQuery = query(collection(db, "users", user.uid, "workouts"), orderBy("date", "desc"))

    let loaded = { routine: false, workouts: false }
    function checkLoaded() {
      if (loaded.routine && loaded.workouts) setLoading(false)
    }

    const unsubRoutine = onSnapshot(routineRef, (snap) => {
      setRoutine(snap.exists() ? (snap.data() as Routine) : null)
      loaded.routine = true
      checkLoaded()
    })
    const unsubWorkouts = onSnapshot(workoutsQuery, (snap) => {
      setWorkouts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Workout))
      loaded.workouts = true
      checkLoaded()
    })

    return () => {
      unsubRoutine()
      unsubWorkouts()
    }
  }, [user])

  async function saveRoutine(next: Routine) {
    if (!user) return
    await setDoc(doc(db, "users", user.uid, "strength", "routine"), { ...next, updatedAt: Date.now() })
  }

  async function ensureRoutine(): Promise<Routine> {
    if (routine) return routine
    const next = emptyRoutine()
    await saveRoutine(next)
    return next
  }

  async function addWorkout(workout: NewWorkout) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "workouts"), { ...workout, createdAt: Date.now() })
  }

  async function deleteWorkout(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "workouts", id))
  }

  return {
    routine,
    workouts,
    loading,
    saveRoutine,
    ensureRoutine,
    addWorkout,
    deleteWorkout,
  }
}
