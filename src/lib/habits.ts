import { addDays, fromDateKey, toDateKey, todayKey, weekRange } from "./date"
import type { Habit } from "../types"

export const HABIT_MILESTONES = [3, 7, 14, 21, 30, 50, 66, 100, 200, 365]

export function habitCreatedKey(habit: Habit): string {
  return toDateKey(new Date(habit.createdAt))
}

function getValue(logs: Record<string, number>, dateKey: string): number {
  return logs[dateKey] ?? 0
}

export function isDueOn(habit: Habit, dateKey: string): boolean {
  if (habit.schedule.mode === "weekdays") {
    return habit.schedule.days.includes(fromDateKey(dateKey).getDay())
  }
  // "daily" and "timesPerWeek" are candidates every day — timesPerWeek is
  // flexible about which days, so any day can carry a completion.
  return true
}

export function isCompletedOn(habit: Habit, value: number): boolean {
  return habit.type === "amount" ? value >= habit.target : value >= 1
}

function weekCompletions(habit: Habit, logs: Record<string, number>, weekDays: Date[]): number {
  return weekDays.reduce((n, d) => n + (isCompletedOn(habit, getValue(logs, toDateKey(d))) ? 1 : 0), 0)
}

function currentStreakDaily(habit: Habit, logs: Record<string, number>, today: string): number {
  const createdKey = habitCreatedKey(habit)
  let streak = 0
  let cursorKey = today
  // Grace period: if today is due but not completed yet, don't break the
  // streak just for that — start counting from yesterday instead.
  if (isDueOn(habit, cursorKey) && !isCompletedOn(habit, getValue(logs, cursorKey))) {
    cursorKey = toDateKey(addDays(fromDateKey(cursorKey), -1))
  }
  while (cursorKey >= createdKey) {
    if (isDueOn(habit, cursorKey)) {
      if (isCompletedOn(habit, getValue(logs, cursorKey))) {
        streak += 1
      } else {
        break
      }
    }
    cursorKey = toDateKey(addDays(fromDateKey(cursorKey), -1))
  }
  return streak
}

function currentStreakWeekly(
  habit: Habit,
  logs: Record<string, number>,
  weekStartsOn: 0 | 1,
  todayDate: Date,
): number {
  const target = habit.schedule.timesPerWeek
  const createdKey = habitCreatedKey(habit)
  let streak = 0
  let cursorDate = weekRange(todayDate, weekStartsOn).start
  if (weekCompletions(habit, logs, weekRange(cursorDate, weekStartsOn).days) >= target) {
    streak += 1
  }
  for (;;) {
    cursorDate = addDays(cursorDate, -7)
    const { end, days } = weekRange(cursorDate, weekStartsOn)
    if (toDateKey(end) < createdKey) break
    if (weekCompletions(habit, logs, days) >= target) {
      streak += 1
    } else {
      break
    }
  }
  return streak
}

export function currentStreak(
  habit: Habit,
  logs: Record<string, number>,
  weekStartsOn: 0 | 1,
  today: string = todayKey(),
): number {
  if (habit.schedule.mode === "timesPerWeek") {
    return currentStreakWeekly(habit, logs, weekStartsOn, fromDateKey(today))
  }
  return currentStreakDaily(habit, logs, today)
}

function longestStreakDaily(habit: Habit, logs: Record<string, number>): number {
  const createdKey = habitCreatedKey(habit)
  const today = todayKey()
  let longest = 0
  let running = 0
  let cursorKey = createdKey
  while (cursorKey <= today) {
    if (isDueOn(habit, cursorKey)) {
      if (isCompletedOn(habit, getValue(logs, cursorKey))) {
        running += 1
        longest = Math.max(longest, running)
      } else {
        running = 0
      }
    }
    cursorKey = toDateKey(addDays(fromDateKey(cursorKey), 1))
  }
  return longest
}

function longestStreakWeekly(habit: Habit, logs: Record<string, number>, weekStartsOn: 0 | 1): number {
  const target = habit.schedule.timesPerWeek
  const createdKey = habitCreatedKey(habit)
  const lastWeekStart = weekRange(new Date(), weekStartsOn).start
  let cursorDate = weekRange(fromDateKey(createdKey), weekStartsOn).start
  let longest = 0
  let running = 0
  while (toDateKey(cursorDate) <= toDateKey(lastWeekStart)) {
    const { days } = weekRange(cursorDate, weekStartsOn)
    if (weekCompletions(habit, logs, days) >= target) {
      running += 1
      longest = Math.max(longest, running)
    } else {
      running = 0
    }
    cursorDate = addDays(cursorDate, 7)
  }
  return longest
}

export function longestStreak(habit: Habit, logs: Record<string, number>, weekStartsOn: 0 | 1): number {
  if (habit.schedule.mode === "timesPerWeek") {
    return longestStreakWeekly(habit, logs, weekStartsOn)
  }
  return longestStreakDaily(habit, logs)
}

/** Fraction of due days completed in the trailing `days` window, or null if the habit wasn't due at all in it. */
export function completionRate(
  habit: Habit,
  logs: Record<string, number>,
  days = 30,
  today: string = todayKey(),
): number | null {
  const createdKey = habitCreatedKey(habit)
  let due = 0
  let done = 0
  let cursorKey = toDateKey(addDays(fromDateKey(today), -(days - 1)))
  while (cursorKey <= today) {
    if (cursorKey >= createdKey && isDueOn(habit, cursorKey)) {
      due += 1
      if (isCompletedOn(habit, getValue(logs, cursorKey))) done += 1
    }
    cursorKey = toDateKey(addDays(fromDateKey(cursorKey), 1))
  }
  return due === 0 ? null : done / due
}

export function aggregateDayStats(
  habits: Habit[],
  logsByHabit: Record<string, Record<string, number>>,
  dateKey: string,
): { due: number; done: number } {
  let due = 0
  let done = 0
  for (const habit of habits) {
    if (habit.archived) continue
    if (habitCreatedKey(habit) > dateKey) continue
    if (!isDueOn(habit, dateKey)) continue
    due += 1
    if (isCompletedOn(habit, getValue(logsByHabit[habit.id] ?? {}, dateKey))) done += 1
  }
  return { due, done }
}

export function nextMilestone(streak: number): number | null {
  return HABIT_MILESTONES.find((m) => m > streak) ?? null
}

export function hitMilestone(streak: number): boolean {
  return HABIT_MILESTONES.includes(streak)
}
