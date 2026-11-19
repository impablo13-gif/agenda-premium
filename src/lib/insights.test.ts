import { describe, it, expect } from "vitest"
import {
  taskWeekSummary,
  habitWeekRate,
  workoutsInRange,
  temasTouchedInRange,
  nutritionDaysLogged,
  averageGoalProgress,
  consistencyHeatmap,
} from "./insights"
import type { FoodDiaryEntry, Goal, Habit, Task, TemaProgress, Workout } from "../types"

const WEEK = ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-10", "2026-01-11"]

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t1",
    title: "Test",
    notes: "",
    done: false,
    dueDate: "2026-01-05",
    reminderTime: null,
    reminderAt: null,
    reminderPushed: false,
    upcomingReminders: [],
    priority: "none",
    categoryId: null,
    subtasks: [],
    recurrence: null,
    completedDates: [],
    order: 0,
    createdAt: 0,
    updatedAt: 0,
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
    createdAt: new Date("2025-01-01T00:00:00Z").getTime(),
    ...overrides,
  }
}

describe("taskWeekSummary", () => {
  it("counts due tasks across the week and how many were completed that day", () => {
    const tasks = [
      makeTask({ id: "a", dueDate: "2026-01-05", done: true }),
      makeTask({ id: "b", dueDate: "2026-01-06", done: false }),
      makeTask({ id: "c", dueDate: "2026-02-01", done: true }), // outside the week
    ]
    expect(taskWeekSummary(tasks, WEEK)).toEqual({ total: 2, done: 1 })
  })
})

describe("habitWeekRate", () => {
  it("returns null when there are no active habits", () => {
    expect(habitWeekRate([], {}, "2026-01-11")).toBeNull()
  })

  it("averages the 7-day completion rate across active habits, skipping archived ones", () => {
    const h1 = makeHabit({ id: "h1" })
    const h2 = makeHabit({ id: "h2", archived: true })
    const logs = { h1: { "2026-01-11": 1, "2026-01-10": 1 } }
    const rate = habitWeekRate([h1, h2], logs, "2026-01-11")
    expect(rate).not.toBeNull()
    expect(rate).toBeGreaterThan(0)
  })
})

describe("workoutsInRange / temasTouchedInRange / nutritionDaysLogged", () => {
  it("counts workouts whose date falls within the range", () => {
    const workouts: Workout[] = [
      { id: "w1", date: "2026-01-06", dayId: null, dayName: "", focus: "", manual: true, durationMin: null, volume: 0, setCount: 0, sessionRpe: null, exercises: [], createdAt: 0 },
      { id: "w2", date: "2026-02-01", dayId: null, dayName: "", focus: "", manual: true, durationMin: null, volume: 0, setCount: 0, sessionRpe: null, exercises: [], createdAt: 0 },
    ]
    expect(workoutsInRange(workouts, "2026-01-05", "2026-01-11")).toBe(1)
  })

  it("counts distinct temas touched in the range", () => {
    const progress: Record<string, TemaProgress> = {
      G01: { studied: true, firstStudied: "2026-01-01", lastStudied: "2026-01-06", minutes: 30, step: 0, due: null, reviewsDone: 0, difficulty: 0.5, lastFeelings: [] },
      G02: { studied: true, firstStudied: "2025-01-01", lastStudied: "2025-12-01", minutes: 30, step: 0, due: null, reviewsDone: 0, difficulty: 0.5, lastFeelings: [] },
    }
    expect(temasTouchedInRange(progress, "2026-01-05", "2026-01-11")).toBe(1)
  })

  it("counts distinct days with a food diary entry in the range", () => {
    const entries: FoodDiaryEntry[] = [
      { id: "e1", date: "2026-01-06", mealType: "comida", foodName: "x", quantityGrams: null, kcal: 1, macros: { protein: 0, carbs: 0, fat: 0 }, notes: "", createdAt: 0 },
      { id: "e2", date: "2026-01-06", mealType: "cena", foodName: "y", quantityGrams: null, kcal: 1, macros: { protein: 0, carbs: 0, fat: 0 }, notes: "", createdAt: 0 },
      { id: "e3", date: "2026-02-01", mealType: "cena", foodName: "z", quantityGrams: null, kcal: 1, macros: { protein: 0, carbs: 0, fat: 0 }, notes: "", createdAt: 0 },
    ]
    expect(nutritionDaysLogged(entries, "2026-01-05", "2026-01-11")).toBe(1)
  })
})

describe("averageGoalProgress", () => {
  it("returns null with no active goals", () => {
    expect(averageGoalProgress([], {}, {})).toBeNull()
  })

  it("averages manual-progress goals", () => {
    const goals: Goal[] = [
      { id: "g1", title: "A", description: "", area: "", scale: "month", targetDate: null, status: "active", progressType: "manual", manualProgress: 40, linkedHabitId: null, order: 0, createdAt: 0, completedAt: null },
      { id: "g2", title: "B", description: "", area: "", scale: "month", targetDate: null, status: "active", progressType: "manual", manualProgress: 60, linkedHabitId: null, order: 1, createdAt: 0, completedAt: null },
      { id: "g3", title: "Done", description: "", area: "", scale: "month", targetDate: null, status: "done", progressType: "manual", manualProgress: 100, linkedHabitId: null, order: 2, createdAt: 0, completedAt: 0 },
    ]
    expect(averageGoalProgress(goals, {}, {})).toBe(50)
  })
})

describe("consistencyHeatmap", () => {
  it("returns one cell per day, oldest first, ending on `today`", () => {
    const cells = consistencyHeatmap([], {}, 5, "2026-01-10")
    expect(cells.map((c) => c.key)).toEqual(["2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-10"])
  })

  it("computes each day's level as the share of due habits completed that day", () => {
    const h1 = {
      id: "h1",
      name: "A",
      icon: "x",
      color: "sage" as const,
      type: "check" as const,
      unit: "",
      target: 1,
      schedule: { mode: "daily" as const, days: [], timesPerWeek: 5 },
      note: "",
      archived: false,
      order: 0,
      createdAt: 0,
    }
    const h2 = { ...h1, id: "h2" }
    const logs = { h1: { "2026-01-10": 1 } }
    const cells = consistencyHeatmap([h1, h2], logs, 1, "2026-01-10")
    expect(cells).toEqual([{ key: "2026-01-10", level: 0.5 }])
  })

  it("is 0 for a day with nothing due, not NaN", () => {
    const cells = consistencyHeatmap([], {}, 1, "2026-01-10")
    expect(cells).toEqual([{ key: "2026-01-10", level: 0 }])
  })
})
