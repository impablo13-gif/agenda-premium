import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { Note } from "../types"

export type NewNote = Omit<Note, "id" | "createdAt" | "updatedAt">

export function useNotes() {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setNotes([])
      setLoading(false)
      return
    }
    const q = query(collection(db, "users", user.uid, "notes"), orderBy("updatedAt", "desc"))
    const unsubscribe = onSnapshot(q, (snap) => {
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Note))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function addNote(note: NewNote) {
    if (!user) return
    const now = Date.now()
    await addDoc(collection(db, "users", user.uid, "notes"), { ...note, createdAt: now, updatedAt: now })
  }

  async function updateNote(id: string, fields: Partial<Note>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "notes", id), { ...fields, updatedAt: Date.now() })
  }

  async function deleteNote(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "notes", id))
  }

  return { notes, loading, addNote, updateNote, deleteNote }
}
