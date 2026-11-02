import { collection, getDocs } from "firebase/firestore"
import { db } from "./firebase"

/**
 * Client-side-only data export/backup. Firestore already protects against
 * data loss (it's a durable, replicated database — not something that
 * lives only on this device), but the brief also asks for a recovery
 * mechanism the user can act on directly: a portable copy they hold
 * themselves, independent of this specific account/app ever existing.
 */
export async function exportUserData(uid: string): Promise<void> {
  const collections = [
    "tasks",
    "events",
    "categories",
    "weeklyReviews",
    "dailyNotes",
    "habits",
    "habitLogs",
    "accounts",
    "transactions",
    "pendingReceivables",
    "strength",
    "workouts",
    "nutrition",
    "foodDiary",
    "nutritionFavorites",
    "goals",
    "studyProgress",
    "testResults",
    "notes",
    "wellness",
  ] as const
  const data: Record<string, unknown[]> = {}

  for (const name of collections) {
    const snap = await getDocs(collection(db, "users", uid, name))
    data[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    app: "Agenda Premium",
    ...data,
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `agenda-premium-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
