import { fromDateKey } from "./date"
import type { LoggedSet, Routine, RoutineDay, RoutineExercise, Workout, WorkoutExerciseLog } from "../types"

export function makeRoutineExercise(partial: Partial<RoutineExercise> & { name: string }): RoutineExercise {
  return {
    id: partial.id ?? crypto.randomUUID(),
    name: partial.name.trim(),
    pattern: partial.pattern ?? "aislamiento",
    sets: Math.max(1, partial.sets ?? 3),
    targetReps: partial.targetReps?.trim() || "8-12",
    targetRpe: partial.targetRpe ?? null,
    restSeconds: partial.restSeconds ?? 90,
    notes: partial.notes ?? "",
  }
}

export function makeRoutineDay(partial: Partial<RoutineDay> & { name?: string }): RoutineDay {
  return {
    id: partial.id ?? crypto.randomUUID(),
    name: partial.name?.trim() || "Día",
    focus: partial.focus ?? "",
    warmup: partial.warmup ?? "",
    coolDown: partial.coolDown ?? "",
    exercises: partial.exercises ?? [],
  }
}

export function emptyRoutine(): Routine {
  return { name: "Mi rutina", days: [], schedule: [[], [], [], [], [], [], []], updatedAt: Date.now() }
}

export interface PlannedSession {
  dayId: string
  day: RoutineDay
  done: boolean
  workoutId: string | null
}

/** What's scheduled for a given date, cross-referenced with workouts already logged that day. */
export function plannedFor(dateKey: string, routine: Routine | null, workouts: Workout[]): PlannedSession[] {
  if (!routine) return []
  const dayIds = routine.schedule[fromDateKey(dateKey).getDay()] ?? []
  const dayWorkouts = workouts.filter((w) => w.date === dateKey)
  return dayIds
    .map((id) => routine.days.find((d) => d.id === id))
    .filter((d): d is RoutineDay => !!d)
    .map((day) => {
      const workout = dayWorkouts.find((w) => w.dayId === day.id)
      return { dayId: day.id, day, done: !!workout, workoutId: workout?.id ?? null }
    })
}

export function computeVolume(exercises: WorkoutExerciseLog[]): number {
  let volume = 0
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.weight != null && set.reps != null) volume += set.weight * set.reps
    }
  }
  return Math.round(volume * 100) / 100
}

export function countSets(exercises: WorkoutExerciseLog[]): number {
  return exercises.reduce((n, ex) => n + ex.sets.length, 0)
}

/** Most recent logged sets for an exercise across past workouts, for prefilling the next session. */
export function lastSetsForExercise(workouts: Workout[], exerciseName: string): LoggedSet[] | null {
  const sorted = [...workouts].sort((a, b) => b.createdAt - a.createdAt)
  for (const w of sorted) {
    const ex = w.exercises.find((e) => e.exerciseName.trim().toLowerCase() === exerciseName.trim().toLowerCase())
    if (ex && ex.sets.length > 0) return ex.sets
  }
  return null
}

export const STANDARD_PLATES = [20, 15, 10, 5, 2.5, 1.25] as const

export interface PlateBreakdown {
  /** Plates for one side of the bar, heaviest first. */
  perSide: number[]
  /** Total weight actually loaded (bar + both sides), may be below target if it can't be matched exactly. */
  achievedWeight: number
  /** Target minus achieved, when the available plates can't hit the target exactly. */
  remainder: number
}

/** Greedily picks plates per side to hit a target total weight, heaviest-first. Pure math, no state. */
export function calculatePlates(
  targetWeight: number,
  barWeight = 20,
  availablePlates: readonly number[] = STANDARD_PLATES,
): PlateBreakdown {
  let perSideTarget = Math.max(0, (targetWeight - barWeight) / 2)
  const perSide: number[] = []
  const sortedPlates = [...availablePlates].sort((a, b) => b - a)
  for (const plate of sortedPlates) {
    while (perSideTarget - plate >= -1e-9) {
      perSide.push(plate)
      perSideTarget = Math.round((perSideTarget - plate) * 100) / 100
    }
  }
  const achievedWeight = barWeight + perSide.reduce((sum, p) => sum + p, 0) * 2
  const remainder = Math.round((targetWeight - achievedWeight) * 100) / 100
  return { perSide, achievedWeight, remainder }
}
