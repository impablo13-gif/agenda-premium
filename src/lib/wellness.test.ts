import { describe, it, expect } from "vitest"
import { entriesInRange, averagesFor } from "./wellness"
import type { WellnessEntry } from "../types"

function makeEntry(overrides: Partial<WellnessEntry> = {}): WellnessEntry {
  return {
    id: "2026-01-05",
    date: "2026-01-05",
    sleepHours: 7,
    energy: 4,
    mood: 4,
    notes: "",
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

describe("entriesInRange", () => {
  it("filters entries by date range, inclusive", () => {
    const entries = [makeEntry({ date: "2026-01-04" }), makeEntry({ date: "2026-01-05" }), makeEntry({ date: "2026-01-12" })]
    expect(entriesInRange(entries, "2026-01-05", "2026-01-11").map((e) => e.date)).toEqual(["2026-01-05"])
  })
})

describe("averagesFor", () => {
  it("returns null for all dimensions with no entries", () => {
    expect(averagesFor([])).toEqual({ sleepHours: null, energy: null, mood: null, daysLogged: 0 })
  })

  it("averages each dimension independently, ignoring missing values", () => {
    const entries = [
      makeEntry({ sleepHours: 8, energy: 5, mood: 4 }),
      makeEntry({ sleepHours: 6, energy: null, mood: 2 }),
    ]
    const avg = averagesFor(entries)
    expect(avg.sleepHours).toBe(7)
    expect(avg.energy).toBe(5) // only one value logged
    expect(avg.mood).toBe(3)
    expect(avg.daysLogged).toBe(2)
  })
})
