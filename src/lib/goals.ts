import { completionRate } from "./habits"
import type { Goal, GoalScale, Habit } from "../types"

export const GOAL_SCALE_LABEL: Record<GoalScale, string> = {
  year: "Anual",
  quarter: "Trimestral",
  month: "Mensual",
  week: "Semanal",
}

/**
 * A goal's progress (0-100). Manual goals report their own stored value;
 * goals linked to a habit derive it from that habit's completion rate over
 * the last 30 days, so progress stays truthful instead of needing a second
 * number kept in sync by hand.
 */
export function goalProgress(goal: Goal, linkedHabit: Habit | undefined, habitLogs: Record<string, number>): number {
  if (goal.progressType === "linkedHabit" && linkedHabit) {
    const rate = completionRate(linkedHabit, habitLogs, 30)
    return rate === null ? 0 : Math.round(rate * 100)
  }
  return Math.max(0, Math.min(100, goal.manualProgress))
}

/** Active goals first (soonest target date first, no-date goals last), then everything else. */
export function sortGoals(goals: Goal[]): Goal[] {
  return [...goals].sort((a, b) => {
    if (a.status !== b.status) return a.status === "active" ? -1 : b.status === "active" ? 1 : 0
    if (a.targetDate && b.targetDate) return a.targetDate.localeCompare(b.targetDate)
    if (a.targetDate) return -1
    if (b.targetDate) return 1
    return b.createdAt - a.createdAt
  })
}
