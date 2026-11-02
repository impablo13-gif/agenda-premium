import { useEffect, useState } from "react"
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { FoodDiaryEntry, FoodFavorite, NutritionProfile } from "../types"

export type NewDiaryEntry = Omit<FoodDiaryEntry, "id" | "createdAt">
export type NewFavorite = Omit<FoodFavorite, "id">

export function useNutrition() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<NutritionProfile | null>(null)
  const [entries, setEntries] = useState<FoodDiaryEntry[]>([])
  const [favorites, setFavorites] = useState<FoodFavorite[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setProfile(null)
      setEntries([])
      setFavorites([])
      setLoading(false)
      return
    }
    const profileRef = doc(db, "users", user.uid, "nutrition", "profile")
    const entriesQuery = query(collection(db, "users", user.uid, "foodDiary"), orderBy("date", "desc"))
    const favoritesQuery = collection(db, "users", user.uid, "nutritionFavorites")

    let loaded = { profile: false, entries: false, favorites: false }
    function checkLoaded() {
      if (loaded.profile && loaded.entries && loaded.favorites) setLoading(false)
    }

    const unsubProfile = onSnapshot(profileRef, (snap) => {
      setProfile(snap.exists() ? (snap.data() as NutritionProfile) : null)
      loaded.profile = true
      checkLoaded()
    })
    const unsubEntries = onSnapshot(entriesQuery, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FoodDiaryEntry))
      loaded.entries = true
      checkLoaded()
    })
    const unsubFavorites = onSnapshot(favoritesQuery, (snap) => {
      setFavorites(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FoodFavorite))
      loaded.favorites = true
      checkLoaded()
    })

    return () => {
      unsubProfile()
      unsubEntries()
      unsubFavorites()
    }
  }, [user])

  async function saveProfile(next: Omit<NutritionProfile, "updatedAt">) {
    if (!user) return
    await setDoc(doc(db, "users", user.uid, "nutrition", "profile"), { ...next, updatedAt: Date.now() })
  }

  async function addEntry(entry: NewDiaryEntry) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "foodDiary"), { ...entry, createdAt: Date.now() })
  }

  async function updateEntry(id: string, fields: Partial<FoodDiaryEntry>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "foodDiary", id), fields)
  }

  async function deleteEntry(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "foodDiary", id))
  }

  async function addFavorite(favorite: NewFavorite) {
    if (!user) return
    const exists = favorites.some((f) => f.foodName.trim().toLowerCase() === favorite.foodName.trim().toLowerCase())
    if (exists) return
    await addDoc(collection(db, "users", user.uid, "nutritionFavorites"), favorite)
  }

  async function deleteFavorite(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "nutritionFavorites", id))
  }

  return { profile, entries, favorites, loading, saveProfile, addEntry, updateEntry, deleteEntry, addFavorite, deleteFavorite }
}
