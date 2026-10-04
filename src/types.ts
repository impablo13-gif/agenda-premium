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
