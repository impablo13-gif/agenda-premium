import type { WellnessEntry } from "../types"

export function entriesInRange(entries: WellnessEntry[], startKey: string, endKey: string): WellnessEntry[] {
  return entries.filter((e) => e.date >= startKey && e.date <= endKey)
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
}

export interface WellnessAverages {
  sleepHours: number | null
  energy: number | null
  mood: number | null
  daysLogged: number
}

export function averagesFor(entries: WellnessEntry[]): WellnessAverages {
  const sleep = entries.map((e) => e.sleepHours).filter((v): v is number => v != null)
  const energy = entries.map((e) => e.energy).filter((v): v is number => v != null)
  const mood = entries.map((e) => e.mood).filter((v): v is number => v != null)
  return {
    sleepHours: average(sleep),
    energy: average(energy),
    mood: average(mood),
    daysLogged: entries.length,
  }
}
