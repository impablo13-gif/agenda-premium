import { describe, it, expect } from "vitest"
import { tasksForDate, eventsForDate } from "./agenda"
import type { Task, CalendarEvent } from "../types"

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: "t1",
    title: "Task",
    notes: "",
    done: false,
    dueDate: null,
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

function makeEvent(overrides: Partial<CalendarEvent>): CalendarEvent {
  return {
    id: "e1",
    title: "Event",
    notes: "",
    start: "2026-01-05T09:00:00.000Z",
    end: "2026-01-05T10:00:00.000Z",
    allDay: false,
    categoryId: null,
    recurrence: null,
    upcomingReminders: [],
    reminderPushed: false,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

describe("tasksForDate", () => {
  it("includes a non-recurring task only on its exact dueDate", () => {
    const task = makeTask({ dueDate: "2026-01-05" })
    expect(tasksForDate([task], "2026-01-05")).toEqual([task])
    expect(tasksForDate([task], "2026-01-06")).toEqual([])
  })

  it("excludes a non-recurring task with no dueDate from any specific date", () => {
    const task = makeTask({ dueDate: null })
    expect(tasksForDate([task], "2026-01-05")).toEqual([])
  })

  it("includes a recurring task on every date its rule matches, regardless of dueDate", () => {
    const task = makeTask({
      dueDate: null,
      recurrence: { freq: "daily", interval: 1, startDate: "2026-01-01", until: null },
    })
    expect(tasksForDate([task], "2026-01-05")).toEqual([task])
    expect(tasksForDate([task], "2025-12-31")).toEqual([])
  })
})

describe("eventsForDate", () => {
  it("includes a non-recurring event only on the date its start falls on", () => {
    const event = makeEvent({ start: "2026-01-05T09:00:00.000Z", end: "2026-01-05T10:00:00.000Z" })
    const result = eventsForDate([event], "2026-01-05")
    expect(result).toHaveLength(1)
    expect(result[0].event).toBe(event)
  })

  it("shifts a recurring event's time onto each occurrence date, keeping the time-of-day", () => {
    const event = makeEvent({
      start: "2026-01-05T09:00:00.000Z",
      end: "2026-01-05T10:00:00.000Z",
      recurrence: { freq: "weekly", interval: 1, startDate: "2026-01-05", until: null },
    })
    const result = eventsForDate([event], "2026-01-12")
    expect(result).toHaveLength(1)
    // Same UTC hour (09:00), different calendar date.
    expect(result[0].start.startsWith("2026-01-12T09:00")).toBe(true)
    expect(result[0].end.startsWith("2026-01-12T10:00")).toBe(true)
  })

  it("sorts multiple same-day events by start time", () => {
    const late = makeEvent({ id: "late", start: "2026-01-05T18:00:00.000Z", end: "2026-01-05T19:00:00.000Z" })
    const early = makeEvent({ id: "early", start: "2026-01-05T08:00:00.000Z", end: "2026-01-05T09:00:00.000Z" })
    const result = eventsForDate([late, early], "2026-01-05")
    expect(result.map((r) => r.event.id)).toEqual(["early", "late"])
  })
})
