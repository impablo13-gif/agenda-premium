import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { computeEventUpcomingReminders, computeTaskUpcomingReminders } from "./precomputeReminders"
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

// 2026-01-05 is a Monday (verified against date-fns in this repo's other
// recurrence tests) — pinning "now" keeps the 30-day lookahead window
// deterministic instead of depending on the day the test happens to run.
const FIXED_NOW = new Date("2026-01-05T00:00:00.000Z")

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(FIXED_NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe("computeTaskUpcomingReminders", () => {
  it("returns [] for a non-recurring task, even with a reminderTime", () => {
    const task = makeTask({ recurrence: null, reminderTime: "09:00" })
    expect(computeTaskUpcomingReminders(task)).toEqual([])
  })

  it("returns [] for a recurring task with no reminderTime set", () => {
    const task = makeTask({
      reminderTime: null,
      recurrence: { freq: "daily", interval: 1, startDate: "2026-01-05", until: null },
    })
    expect(computeTaskUpcomingReminders(task)).toEqual([])
  })

  // Expected instants are built the same way the production code builds
  // them (local "HH:mm" -> instant) rather than hardcoded UTC strings, so
  // this test is correct regardless of which timezone it runs in.
  const at = (dateKey: string, time: string) => new Date(`${dateKey}T${time}:00`).toISOString()

  it("computes one instant per occurrence within the lookahead window, at reminderTime", () => {
    const task = makeTask({
      reminderTime: "09:00",
      recurrence: { freq: "weekly", interval: 1, byDay: [1], startDate: "2026-01-05", until: null }, // Mondays
    })
    const result = computeTaskUpcomingReminders(task)
    // Mondays within [2026-01-05, 2026-02-04]: Jan 5, 12, 19, 26, Feb 2.
    expect(result).toEqual(
      ["2026-01-05", "2026-01-12", "2026-01-19", "2026-01-26", "2026-02-02"].map((d) => at(d, "09:00")),
    )
  })

  it("excludes dates already marked completed", () => {
    const task = makeTask({
      reminderTime: "09:00",
      recurrence: { freq: "weekly", interval: 1, byDay: [1], startDate: "2026-01-05", until: null },
      completedDates: ["2026-01-12"],
    })
    const result = computeTaskUpcomingReminders(task)
    expect(result).not.toContain(at("2026-01-12", "09:00"))
    expect(result).toContain(at("2026-01-05", "09:00"))
  })
})

describe("computeEventUpcomingReminders", () => {
  it("returns [] for a non-recurring event", () => {
    const event = makeEvent({ recurrence: null })
    expect(computeEventUpcomingReminders(event)).toEqual([])
  })

  it("returns [] for an all-day recurring event", () => {
    const event = makeEvent({
      allDay: true,
      recurrence: { freq: "daily", interval: 1, startDate: "2026-01-05", until: null },
    })
    expect(computeEventUpcomingReminders(event)).toEqual([])
  })

  it("shifts the event's own time-of-day onto each occurrence date", () => {
    const event = makeEvent({
      start: "2026-01-05T09:00:00.000Z",
      end: "2026-01-05T10:00:00.000Z",
      recurrence: { freq: "weekly", interval: 1, byDay: [1], startDate: "2026-01-05", until: null },
    })
    const result = computeEventUpcomingReminders(event)
    expect(result[0]).toBe("2026-01-05T09:00:00.000Z")
    expect(result[1]).toBe("2026-01-12T09:00:00.000Z")
    expect(result.every((iso) => iso.includes("T09:00:00"))).toBe(true)
  })
})
