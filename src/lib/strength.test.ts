import { describe, it, expect } from "vitest"
import {
  plannedFor,
  computeVolume,
  countSets,
  lastSetsForExercise,
  makeRoutineDay,
  emptyRoutine,
  calculatePlates,
} from "./strength"
import type { Routine, Workout } from "../types"

function makeWorkout(overrides: Partial<Workout> = {}): Workout {
  return {
    id: "w1",
    date: "2026-01-05",
    dayId: null,
    dayName: "Día A",
    focus: "",
    manual: false,
    durationMin: null,
    volume: 0,
    setCount: 0,
    sessionRpe: null,
    exercises: [],
    createdAt: Date.now(),
    ...overrides,
  }
}

describe("plannedFor", () => {
  it("returns nothing when there's no routine", () => {
    expect(plannedFor("2026-01-05", null, [])).toEqual([])
  })

  it("projects the day(s) scheduled for that weekday", () => {
    const day = makeRoutineDay({ id: "dayA", name: "Día A" })
    const routine: Routine = {
      ...emptyRoutine(),
      days: [day],
      // 2026-01-05 is a Monday -> getDay() = 1
      schedule: [[], ["dayA"], [], [], [], [], []],
    }
    const planned = plannedFor("2026-01-05", routine, [])
    expect(planned).toHaveLength(1)
    expect(planned[0].dayId).toBe("dayA")
    expect(planned[0].done).toBe(false)
  })

  it("marks a planned day done when a matching workout already exists for that date", () => {
    const day = makeRoutineDay({ id: "dayA" })
    const routine: Routine = { ...emptyRoutine(), days: [day], schedule: [[], ["dayA"], [], [], [], [], []] }
    const workouts = [makeWorkout({ id: "w1", date: "2026-01-05", dayId: "dayA" })]
    const planned = plannedFor("2026-01-05", routine, workouts)
    expect(planned[0].done).toBe(true)
    expect(planned[0].workoutId).toBe("w1")
  })

  it("returns nothing for a weekday with no days scheduled", () => {
    const day = makeRoutineDay({ id: "dayA" })
    const routine: Routine = { ...emptyRoutine(), days: [day], schedule: [[], ["dayA"], [], [], [], [], []] }
    // 2026-01-06 is a Tuesday -> nothing scheduled
    expect(plannedFor("2026-01-06", routine, [])).toEqual([])
  })
})

describe("computeVolume / countSets", () => {
  it("sums weight x reps across sets, ignoring sets missing weight or reps", () => {
    const exercises = [
      {
        exerciseName: "Sentadilla con barra",
        pattern: "sentadilla" as const,
        sets: [
          { weight: 60, reps: 8, rpe: 8 },
          { weight: 60, reps: 6, rpe: 9 },
          { weight: null, reps: 10, rpe: null }, // bodyweight set, no weight logged
        ],
      },
    ]
    expect(computeVolume(exercises)).toBe(60 * 8 + 60 * 6)
    expect(countSets(exercises)).toBe(3)
  })
})

describe("lastSetsForExercise", () => {
  it("returns the sets from the most recent workout containing that exercise", () => {
    const older = makeWorkout({
      id: "w1",
      createdAt: 1000,
      exercises: [{ exerciseName: "Press de banca con barra", pattern: "empuje_horizontal", sets: [{ weight: 50, reps: 8, rpe: 8 }] }],
    })
    const newer = makeWorkout({
      id: "w2",
      createdAt: 2000,
      exercises: [{ exerciseName: "Press de banca con barra", pattern: "empuje_horizontal", sets: [{ weight: 52.5, reps: 8, rpe: 8 }] }],
    })
    const result = lastSetsForExercise([older, newer], "Press de banca con barra")
    expect(result).toEqual([{ weight: 52.5, reps: 8, rpe: 8 }])
  })

  it("is case/whitespace-insensitive and returns null when never logged", () => {
    const w = makeWorkout({
      exercises: [{ exerciseName: "Sentadilla con barra", pattern: "sentadilla", sets: [{ weight: 60, reps: 8, rpe: 8 }] }],
    })
    expect(lastSetsForExercise([w], "  sentadilla CON BARRA ")).not.toBeNull()
    expect(lastSetsForExercise([w], "Peso muerto convencional")).toBeNull()
  })
})

describe("calculatePlates", () => {
  it("splits an exact target evenly per side, heaviest plates first", () => {
    const result = calculatePlates(130, 20)
    expect(result.perSide).toEqual([20, 20, 15])
    expect(result.achievedWeight).toBe(130)
    expect(result.remainder).toBe(0)
  })

  it("returns no plates when the target is at or below bar weight", () => {
    expect(calculatePlates(20, 20)).toEqual({ perSide: [], achievedWeight: 20, remainder: 0 })
    expect(calculatePlates(10, 20)).toEqual({ perSide: [], achievedWeight: 20, remainder: -10 })
  })

  it("reports a remainder when the target can't be matched exactly with the available plates", () => {
    const result = calculatePlates(101, 20, [20, 15, 10, 5])
    expect(result.achievedWeight).toBe(100)
    expect(result.remainder).toBe(1)
  })

  it("respects a custom plate set and bar weight", () => {
    const result = calculatePlates(45, 15, [10, 5, 2.5])
    expect(result.perSide).toEqual([10, 5])
    expect(result.achievedWeight).toBe(45)
  })
})
