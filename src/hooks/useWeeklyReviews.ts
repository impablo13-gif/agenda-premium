import { useEffect, useState } from "react"
import { doc, onSnapshot, setDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { WeeklyReview } from "../types"

export function useWeeklyReview(weekStartKey: string) {
  const { user } = useAuth()
  const [review, setReview] = useState<WeeklyReview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setReview(null)
      setLoading(false)
      return
    }
    const ref = doc(db, "users", user.uid, "weeklyReviews", weekStartKey)
    const unsubscribe = onSnapshot(ref, (snap) => {
      setReview(snap.exists() ? ({ id: snap.id, ...snap.data() } as WeeklyReview) : null)
      setLoading(false)
    })
    return unsubscribe
  }, [user, weekStartKey])

  async function saveReview(fields: Partial<Omit<WeeklyReview, "id" | "weekStart">>) {
    if (!user) return
    const ref = doc(db, "users", user.uid, "weeklyReviews", weekStartKey)
    await setDoc(
      ref,
      {
        weekStart: weekStartKey,
        wins: review?.wins ?? "",
        improvements: review?.improvements ?? "",
        nextPriorities: review?.nextPriorities ?? "",
        completedAt: null,
        ...fields,
      },
      { merge: true },
    )
  }

  return { review, loading, saveReview }
}
