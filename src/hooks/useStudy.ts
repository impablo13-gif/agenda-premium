import { useEffect, useState } from "react"
import { addDoc, collection, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import { afterReview, afterStudy, emptyProgress } from "../lib/study"
import type { StudyFeeling, TemaProgress, TestResult } from "../types"

export type NewTestResult = Omit<TestResult, "id" | "createdAt">

export function useStudy() {
  const { user } = useAuth()
  const [progress, setProgress] = useState<Record<string, TemaProgress>>({})
  const [tests, setTests] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setProgress({})
      setTests([])
      setLoading(false)
      return
    }
    const progressQuery = collection(db, "users", user.uid, "studyProgress")
    const testsQuery = query(collection(db, "users", user.uid, "testResults"), orderBy("date", "desc"))

    let loaded = { progress: false, tests: false }
    function checkLoaded() {
      if (loaded.progress && loaded.tests) setLoading(false)
    }

    const unsubProgress = onSnapshot(progressQuery, (snap) => {
      const next: Record<string, TemaProgress> = {}
      snap.docs.forEach((d) => {
        next[d.id] = d.data() as TemaProgress
      })
      setProgress(next)
      loaded.progress = true
      checkLoaded()
    })
    const unsubTests = onSnapshot(testsQuery, (snap) => {
      setTests(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as TestResult))
      loaded.tests = true
      checkLoaded()
    })

    return () => {
      unsubProgress()
      unsubTests()
    }
  }, [user])

  async function saveProgress(temaId: string, next: TemaProgress) {
    if (!user) return
    await setDoc(doc(db, "users", user.uid, "studyProgress", temaId), next)
  }

  async function logStudy(temaId: string, date: string, minutes: number, feeling?: StudyFeeling) {
    const current = progress[temaId] ?? emptyProgress()
    await saveProgress(temaId, afterStudy(current, date, minutes, feeling))
  }

  async function logReview(temaId: string, date: string, minutes: number, feeling: StudyFeeling = "normal") {
    const current = progress[temaId] ?? emptyProgress()
    await saveProgress(temaId, afterReview(current, date, minutes, feeling))
  }

  async function addTestResult(result: NewTestResult) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "testResults"), { ...result, createdAt: Date.now() })
  }

  return { progress, tests, loading, logStudy, logReview, addTestResult }
}
