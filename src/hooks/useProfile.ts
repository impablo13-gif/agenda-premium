import { useEffect, useState } from "react"
import { doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import type { UserProfile } from "../types"

const DEFAULT_PROFILE: UserProfile = {
  displayName: "",
  theme: "system",
  weekStartsOn: 1,
  timeFormat: "24h",
  onboarded: false,
  notificationsEnabled: false,
  disabledModules: [],
  budgets: {},
  createdAt: Date.now(),
}

export function useProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setProfile(null)
      setLoading(false)
      return
    }
    const ref = doc(db, "users", user.uid)
    const unsubscribe = onSnapshot(ref, async (snap) => {
      if (!snap.exists()) {
        const initial: UserProfile = {
          ...DEFAULT_PROFILE,
          displayName: user.displayName ?? "",
          createdAt: Date.now(),
        }
        await setDoc(ref, initial)
        setProfile(initial)
      } else {
        setProfile({ ...DEFAULT_PROFILE, ...(snap.data() as UserProfile) })
      }
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  async function updateProfileFields(fields: Partial<UserProfile>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid), fields)
  }

  return { profile, loading, updateProfileFields }
}
