import { useEffect, useState } from "react"
import { collection, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { WellnessEntry } from "../types"

export type WellnessFields = Omit<WellnessEntry, "id" | "date" | "createdAt" | "updatedAt">

export function useWellness() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<WellnessEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setEntries([])
      setLoading(false)
      return
    }
    const q = query(collection(db, "users", user.uid, "wellness"), orderBy("date", "desc"))
    const unsubscribe = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WellnessEntry))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function saveEntry(date: string, fields: Partial<WellnessFields>) {
    if (!user) return
    const existing = entries.find((e) => e.date === date)
    await setDoc(
      doc(db, "users", user.uid, "wellness", date),
      { date, ...fields, createdAt: existing?.createdAt ?? Date.now(), updatedAt: Date.now() },
      { merge: true },
    )
  }

  return { entries, loading, saveEntry }
}
