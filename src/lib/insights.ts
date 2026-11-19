import { tasksForDate } from "./agenda"
import { aggregateDayStats, completionRate } from "./habits"
import { goalProgress } from "./goals"
import { addDays, fromDateKey, toDateKey, todayKey } from "./date"
import type { FoodDiaryEntry, Goal, Habit, Task, TemaProgress, Workout } from "../types"

function isTaskDoneForDate(task: Task, dateKey: string): boolean {
  return task.recurrence ? task.completedDates.includes(dateKey) : task.done
}

export interface TaskWeekSummary {
  total: number
  done: number
}

/** Counts tasks due/recurring across the given days (e.g. a week) and how many were completed. */
export function taskWeekSummary(tasks: Task[], weekDayKeys: string[]): TaskWeekSummary {
  let total = 0
  let done = 0
  for (const key of weekDayKeys) {
    for (const t of tasksForDate(tasks, key)) {
      total += 1
      if (isTaskDoneForDate(t, key)) done += 1
    }
  }
  return { total, done }
}

/** Average 7-day completion rate across active habits, or null with no signal yet. */
export function habitWeekRate(habits: Habit[], logsByHabit: Record<string, Record<string, number>>, today: string): number | null {
  const active = habits.filter((h) => !h.archived)
  const rates = active
    .map((h) => completionRate(h, logsByHabit[h.id] ?? {}, 7, today))
    .filter((r): r is number => r !== null)
  if (rates.length === 0) return null
  return rates.reduce((a, b) => a + b, 0) / rates.length
}

export function workoutsInRange(workouts: Workout[], startKey: string, endKey: string): number {
  return workouts.filter((w) => w.date >= startKey && w.date <= endKey).length
}

/** Number of distinct temas with any study/review activity in the date range. */
export function temasTouchedInRange(progress: Record<string, TemaProgress>, startKey: string, endKey: string): number {
  return Object.values(progress).filter((p) => p.lastStudied && p.lastStudied >= startKey && p.lastStudied <= endKey).length
}

/** Number of distinct days with at least one food diary entry in the range. */
export function nutritionDaysLogged(entries: FoodDiaryEntry[], startKey: string, endKey: string): number {
  const dates = new Set(entries.filter((e) => e.date >= startKey && e.date <= endKey).map((e) => e.date))
  return dates.size
}

/** Average progress across active goals, or null when there are none. */
export function averageGoalProgress(
  goals: Goal[],
  habitsById: Record<string, Habit>,
  logsByHabit: Record<string, Record<string, number>>,
): number | null {
  const active = goals.filter((g) => g.status === "active")
  if (active.length === 0) return null
  const values = active.map((g) =>
    goalProgress(g, g.linkedHabitId ? habitsById[g.linkedHabitId] : undefined, g.linkedHabitId ? (logsByHabit[g.linkedHabitId] ?? {}) : {}),
  )
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length)
}

export interface ConsistencyCell {
  key: string
  /** 0-1: share of that day's active/due habits that were completed. */
  level: number
}

/** The last `days` days (oldest first) as a habit-completion heatmap — real per-day ratios, not a guess. */
export function consistencyHeatmap(
  habits: Habit[],
  logsByHabit: Record<string, Record<string, number>>,
  days = 30,
  today: string = todayKey(),
): ConsistencyCell[] {
  const cells: ConsistencyCell[] = []
  for (let i = days - 1; i >= 0; i--) {
    const dateKey = toDateKey(addDays(fromDateKey(today), -i))
    const { due, done } = aggregateDayStats(habits, logsByHabit, dateKey)
    cells.push({ key: dateKey, level: due > 0 ? done / due : 0 })
  }
  return cells
}
