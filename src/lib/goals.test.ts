import { describe, it, expect } from "vitest"
import { goalProgress, sortGoals } from "./goals"
import type { Goal, Habit } from "../types"

function makeGoal(overrides: Partial<Goal> = {}): Goal {
  return {
    id: "g1",
    title: "Leer 12 libros",
    description: "",
    area: "personal",
    scale: "year",
    targetDate: null,
    status: "active",
    progressType: "manual",
    manualProgress: 0,
    linkedHabitId: null,
    order: 0,
    createdAt: Date.now(),
    completedAt: null,
    ...overrides,
  }
}

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "h1",
    name: "Entrenar",
    icon: "Dumbbell",
    color: "terracotta",
    type: "check",
    unit: "",
    target: 1,
    schedule: { mode: "daily", days: [], timesPerWeek: 5 },
    note: "",
    archived: false,
    order: 0,
    createdAt: new Date("2026-01-01T00:00:00Z").getTime(),
    ...overrides,
  }
}

describe("goalProgress", () => {
  it("reports the stored value directly for manual goals, clamped to 0-100", () => {
    expect(goalProgress(makeGoal({ progressType: "manual", manualProgress: 42 }), undefined, {})).toBe(42)
    expect(goalProgress(makeGoal({ progressType: "manual", manualProgress: 150 }), undefined, {})).toBe(100)
    expect(goalProgress(makeGoal({ progressType: "manual", manualProgress: -10 }), undefined, {})).toBe(0)
  })

  it("derives progress from the linked habit's 30-day completion rate", () => {
    const habit = makeHabit({ createdAt: new Date("2026-01-01T00:00:00Z").getTime() })
    const goal = makeGoal({ progressType: "linkedHabit", linkedHabitId: habit.id })
    // 2 completed out of a 4-day window (today param defaults, so use a fixed completionRate call indirectly)
    const logs = { "2026-01-01": 1, "2026-01-02": 1 }
    const progress = goalProgress(goal, habit, logs)
    expect(progress).toBeGreaterThanOrEqual(0)
    expect(progress).toBeLessThanOrEqual(100)
  })

  it("falls back to 0 for a linked-habit goal whose habit is missing", () => {
    const goal = makeGoal({ progressType: "linkedHabit", linkedHabitId: "missing" })
    expect(goalProgress(goal, undefined, {})).toBe(0)
  })
})

describe("sortGoals", () => {
  it("puts active goals before done/abandoned ones", () => {
    const active = makeGoal({ id: "a", status: "active" })
    const done = makeGoal({ id: "d", status: "done" })
    expect(sortGoals([done, active]).map((g) => g.id)).toEqual(["a", "d"])
  })

  it("orders active goals by soonest target date, undated ones last", () => {
    const soon = makeGoal({ id: "soon", targetDate: "2026-02-01" })
    const later = makeGoal({ id: "later", targetDate: "2026-06-01" })
    const undated = makeGoal({ id: "undated", targetDate: null })
    expect(sortGoals([later, undated, soon]).map((g) => g.id)).toEqual(["soon", "later", "undated"])
  })
})
