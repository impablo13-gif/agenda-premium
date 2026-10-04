import { useEffect, useState } from "react"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  writeBatch,
} from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { Category, CategoryColor } from "../types"

// Fixed ids (not auto-generated) so re-running this seed — e.g. two
// effect invocations under React StrictMode, or two tabs racing — is
// idempotent instead of writing duplicate categories.
const DEFAULT_CATEGORIES: (Omit<Category, "id"> & { id: string })[] = [
  { id: "default-trabajo", name: "Trabajo", color: "blue" },
  { id: "default-personal", name: "Personal", color: "sage" },
  { id: "default-salud", name: "Salud", color: "terracotta" },
  { id: "default-aprendizaje", name: "Aprendizaje", color: "ochre" },
]

export function useCategories() {
  const { user } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setCategories([])
      setLoading(false)
      return
    }
    const ref = collection(db, "users", user.uid, "categories")
    const unsubscribe = onSnapshot(ref, async (snap) => {
      if (snap.empty && !snap.metadata.fromCache) {
        const batch = writeBatch(db)
        DEFAULT_CATEGORIES.forEach(({ id, ...cat }) => {
          batch.set(doc(ref, id), cat)
        })
        await batch.commit()
        return
      }
      setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category))
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function addCategory(name: string, color: CategoryColor) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "categories"), { name, color })
  }

  async function updateCategory(id: string, fields: Partial<Omit<Category, "id">>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "categories", id), fields)
  }

  async function deleteCategory(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "categories", id))
  }

  return { categories, loading, addCategory, updateCategory, deleteCategory }
}
