import { useEffect, useState } from "react"
import { doc, onSnapshot, setDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"

export function useDailyNote(dateKey: string) {
  const { user } = useAuth()
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setText("")
      setLoading(false)
      return
    }
    const ref = doc(db, "users", user.uid, "dailyNotes", dateKey)
    const unsubscribe = onSnapshot(ref, (snap) => {
      setText(snap.exists() ? (snap.data().text as string) : "")
      setLoading(false)
    })
    return unsubscribe
  }, [user, dateKey])

  async function saveNote(value: string) {
    if (!user) return
    await setDoc(doc(db, "users", user.uid, "dailyNotes", dateKey), {
      text: value,
      updatedAt: Date.now(),
    })
  }

  return { text, loading, saveNote }
}
