import { describe, it, expect } from "vitest"
import { computeTDEE, dailyTotals, entriesForDate, hasCompleteProfile } from "./nutrition"
import type { FoodDiaryEntry } from "../types"

function makeEntry(overrides: Partial<FoodDiaryEntry> = {}): FoodDiaryEntry {
  return {
    id: "e1",
    date: "2026-01-05",
    mealType: "comida",
    foodName: "Pollo a la plancha",
    quantityGrams: 150,
    kcal: 250,
    macros: { protein: 40, carbs: 0, fat: 8 },
    notes: "",
    createdAt: Date.now(),
    ...overrides,
  }
}

describe("computeTDEE", () => {
  it("computes a lower target for deficit than maintenance for the same profile", () => {
    const base = { weightKg: 75, heightCm: 180, age: 24, sex: "m" as const, activityLevel: "moderado" as const }
    const deficit = computeTDEE({ ...base, goal: "deficit" })
    const maintenance = computeTDEE({ ...base, goal: "mantenimiento" })
    expect(deficit.targetKcal).toBeLessThan(maintenance.targetKcal)
    expect(deficit.bmr).toBe(maintenance.bmr)
  })

  it("gives a higher protein target in deficit than in maintenance (same bodyweight)", () => {
    const base = { weightKg: 75, heightCm: 180, age: 24, sex: "m" as const, activityLevel: "moderado" as const }
    const deficit = computeTDEE({ ...base, goal: "deficit" })
    const maintenance = computeTDEE({ ...base, goal: "mantenimiento" })
    expect(deficit.macros.protein).toBeGreaterThan(maintenance.macros.protein)
  })

  it("never lets carbs go negative when protein+fat already exceed the target", () => {
    const result = computeTDEE({
      weightKg: 120,
      heightCm: 160,
      age: 20,
      sex: "m",
      activityLevel: "sedentario",
      goal: "deficit",
    })
    expect(result.macros.carbs).toBeGreaterThanOrEqual(0)
  })
})

describe("entriesForDate / dailyTotals", () => {
  it("filters entries by date and sums kcal/macros", () => {
    const entries = [
      makeEntry({ id: "e1", date: "2026-01-05", kcal: 250, macros: { protein: 40, carbs: 0, fat: 8 } }),
      makeEntry({ id: "e2", date: "2026-01-05", kcal: 100, macros: { protein: 5, carbs: 15, fat: 2 } }),
      makeEntry({ id: "e3", date: "2026-01-06", kcal: 999, macros: { protein: 99, carbs: 99, fat: 99 } }),
    ]
    const today = entriesForDate(entries, "2026-01-05")
    expect(today).toHaveLength(2)
    expect(dailyTotals(today)).toEqual({ kcal: 350, macros: { protein: 45, carbs: 15, fat: 10 } })
  })

  it("returns zeroed totals for an empty list", () => {
    expect(dailyTotals([])).toEqual({ kcal: 0, macros: { protein: 0, carbs: 0, fat: 0 } })
  })
})

describe("hasCompleteProfile", () => {
  it("is false for null and for a profile missing required numbers", () => {
    expect(hasCompleteProfile(null)).toBe(false)
    expect(
      hasCompleteProfile({
        weightKg: 0,
        heightCm: 180,
        age: 24,
        sex: "m",
        activityLevel: "moderado",
        goal: "mantenimiento",
        updatedAt: 0,
      }),
    ).toBe(false)
  })

  it("is true once weight/height/age are all set", () => {
    expect(
      hasCompleteProfile({
        weightKg: 75,
        heightCm: 180,
        age: 24,
        sex: "m",
        activityLevel: "moderado",
        goal: "mantenimiento",
        updatedAt: 0,
      }),
    ).toBe(true)
  })
})
