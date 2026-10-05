export type Priority = "none" | "low" | "medium" | "high"

export type CategoryColor =
  | "sage"
  | "blue"
  | "mauve"
  | "ochre"
  | "terracotta"
  | "slate"

export interface Category {
  id: string
  name: string
  color: CategoryColor
}

export type RecurrenceFreq = "daily" | "weekly" | "monthly"

export interface Recurrence {
  freq: RecurrenceFreq
  interval: number
  /** 0=Sunday..6=Saturday, only used for weekly */
  byDay?: number[]
  /** ISO date string, occurrences on/after this date */
  startDate: string
  /** ISO date string, inclusive end of recurrence, null = forever */
  until: string | null
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  notes: string
  done: boolean
  /** ISO date (yyyy-MM-dd), null = inbox / no date */
  dueDate: string | null
  /** "Remind me at" time (HH:mm) in the device's local time, for display/editing. */
  reminderTime: string | null
  /**
   * Absolute UTC instant for reminderTime + dueDate, computed client-side
   * (the browser knows the local timezone; the Cloudflare Worker that sends
   * push reminders runs in UTC and must not guess it). Only supported for
   * non-recurring tasks in v1 — see worker/README.md.
   */
  reminderAt: string | null
  /** Set by the push worker once it has sent this one-time reminder. */
  reminderPushed: boolean
  /**
   * For recurring tasks only: absolute UTC instants (ISO) for the next
   * occurrences' reminderTime, computed client-side (same timezone reason
   * as reminderAt) and refreshed periodically while the app is open. The
   * push worker pops the soonest due entry off this array after sending —
   * see worker/README.md for the "must reopen the app sometimes" tradeoff
   * this implies.
   */
  upcomingReminders: string[]
  priority: Priority
  categoryId: string | null
  subtasks: Subtask[]
  recurrence: Recurrence | null
  /** For recurring tasks: dates (yyyy-MM-dd) on which this occurrence was completed */
  completedDates: string[]
  order: number
  createdAt: number
  updatedAt: number
}

export interface CalendarEvent {
  id: string
  title: string
  notes: string
  /** ISO datetime */
  start: string
  /** ISO datetime */
  end: string
  allDay: boolean
  categoryId: string | null
  recurrence: Recurrence | null
  /** For recurring events only — see Task.upcomingReminders. */
  upcomingReminders: string[]
  /** Set by the push worker once it has sent a one-time (non-recurring) reminder. */
  reminderPushed: boolean
  createdAt: number
  updatedAt: number
}

export type ThemePreference = "light" | "dark" | "system"

export interface UserProfile {
  displayName: string
  theme: ThemePreference
  weekStartsOn: 0 | 1
  timeFormat: "12h" | "24h"
  onboarded: boolean
  notificationsEnabled: boolean
  createdAt: number
}

export interface WeeklyReview {
  id: string
  weekStart: string
  wins: string
  improvements: string
  nextPriorities: string
  completedAt: number | null
}
