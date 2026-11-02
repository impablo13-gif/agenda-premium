import { describe, it, expect } from "vitest"
import {
  isDueOn,
  isCompletedOn,
  currentStreak,
  longestStreak,
  completionRate,
  aggregateDayStats,
  nextMilestone,
  hitMilestone,
} from "./habits"
import type { Habit } from "../types"

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "h1",
    name: "Beber agua",
    icon: "Droplet",
    color: "blue",
    type: "check",
    unit: "",
    target: 1,
    schedule: { mode: "daily", days: [], timesPerWeek: 5 },
    note: "",
    archived: false,
    order: 0,
    createdAt: new Date("2026-01-01T00:00:00Z").getTime(),
    ...overrides,
  }
}

describe("isDueOn", () => {
  it("daily is due every day", () => {
    const h = makeHabit({ schedule: { mode: "daily", days: [], timesPerWeek: 5 } })
    expect(isDueOn(h, "2026-01-05")).toBe(true)
  })

  it("weekdays only due on selected days", () => {
    // 2026-01-05 is a Monday (1).
    const h = makeHabit({ schedule: { mode: "weekdays", days: [1, 3, 5], timesPerWeek: 5 } })
    expect(isDueOn(h, "2026-01-05")).toBe(true) // Mon
    expect(isDueOn(h, "2026-01-06")).toBe(false) // Tue
    expect(isDueOn(h, "2026-01-07")).toBe(true) // Wed
  })

  it("timesPerWeek is a candidate every day", () => {
    const h = makeHabit({ schedule: { mode: "timesPerWeek", days: [], timesPerWeek: 3 } })
    expect(isDueOn(h, "2026-01-06")).toBe(true)
  })
})

describe("isCompletedOn", () => {
  it("check type completes at value >= 1", () => {
    const h = makeHabit({ type: "check" })
    expect(isCompletedOn(h, 0)).toBe(false)
    expect(isCompletedOn(h, 1)).toBe(true)
  })

  it("amount type completes at value >= target", () => {
    const h = makeHabit({ type: "amount", target: 8 })
    expect(isCompletedOn(h, 7)).toBe(false)
    expect(isCompletedOn(h, 8)).toBe(true)
    expect(isCompletedOn(h, 9)).toBe(true)
  })
})

describe("currentStreak (daily)", () => {
  it("counts consecutive completed days up to and including today", () => {
    const h = makeHabit()
    const logs = { "2026-01-03": 1, "2026-01-04": 1, "2026-01-05": 1 }
    expect(currentStreak(h, logs, 1, "2026-01-05")).toBe(3)
  })

  it("grace period: today not yet done doesn't break yesterday's streak", () => {
    const h = makeHabit()
    const logs = { "2026-01-04": 1, "2026-01-05": 1 }
    // today = 01-06, not logged yet
    expect(currentStreak(h, logs, 1, "2026-01-06")).toBe(2)
  })

  it("a missed due day breaks the streak", () => {
    const h = makeHabit()
    const logs = { "2026-01-02": 1, "2026-01-04": 1, "2026-01-05": 1 }
    // 01-03 missing in between -> streak only covers 04-05
    expect(currentStreak(h, logs, 1, "2026-01-05")).toBe(2)
  })

  it("weekdays mode only counts due days, skipping non-due ones", () => {
    // Mon/Wed/Fri only; 2026-01-05=Mon, 06=Tue(not due), 07=Wed
    const h = makeHabit({ schedule: { mode: "weekdays", days: [1, 3, 5], timesPerWeek: 5 } })
    const logs = { "2026-01-05": 1, "2026-01-07": 1 }
    expect(currentStreak(h, logs, 1, "2026-01-07")).toBe(2)
  })

  it("never streaks before the habit was created", () => {
    const h = makeHabit({ createdAt: new Date("2026-01-05T00:00:00Z").getTime() })
    const logs = { "2026-01-05": 1 }
    expect(currentStreak(h, logs, 1, "2026-01-05")).toBe(1)
  })
})

describe("currentStreak (timesPerWeek)", () => {
  it("counts the in-progress week once it already hit the target", () => {
    const h = makeHabit({
      createdAt: new Date("2025-12-01T00:00:00Z").getTime(),
      schedule: { mode: "timesPerWeek", days: [], timesPerWeek: 2 },
    })
    // Week of 2026-01-05 (Mon-Sun, weekStartsOn=1): two completions already.
    const logs = { "2026-01-05": 1, "2026-01-06": 1 }
    expect(currentStreak(h, logs, 1, "2026-01-07")).toBeGreaterThanOrEqual(1)
  })

  it("an unmet earlier week breaks the streak walk", () => {
    const h = makeHabit({
      createdAt: new Date("2025-12-01T00:00:00Z").getTime(),
      schedule: { mode: "timesPerWeek", days: [], timesPerWeek: 5 },
    })
    const logs = { "2026-01-05": 1 } // only 1 of 5 this week
    expect(currentStreak(h, logs, 1, "2026-01-07")).toBe(0)
  })
})

describe("longestStreak", () => {
  it("finds the longest run even if it isn't the current one", () => {
    const h = makeHabit()
    const logs = {
      "2026-01-01": 1,
      "2026-01-02": 1,
      "2026-01-03": 1,
      "2026-01-04": 1,
      // gap
      "2026-01-06": 1,
    }
    expect(longestStreak(h, logs, 1)).toBe(4)
  })
})

describe("completionRate", () => {
  it("returns the fraction of due days completed in the window", () => {
    const h = makeHabit({ createdAt: new Date("2026-01-01T00:00:00Z").getTime() })
    const logs = { "2026-01-01": 1, "2026-01-02": 1 }
    expect(completionRate(h, logs, 4, "2026-01-04")).toBe(0.5)
  })

  it("returns null when the habit had no due days in the window", () => {
    const h = makeHabit({ createdAt: new Date("2026-01-10T00:00:00Z").getTime() })
    expect(completionRate(h, {}, 4, "2026-01-04")).toBeNull()
  })
})

describe("aggregateDayStats", () => {
  it("counts due/done across habits, skipping archived ones", () => {
    const h1 = makeHabit({ id: "h1" })
    const h2 = makeHabit({ id: "h2", archived: true })
    const logsByHabit = { h1: { "2026-01-05": 1 } }
    expect(aggregateDayStats([h1, h2], logsByHabit, "2026-01-05")).toEqual({ due: 1, done: 1 })
  })
})

describe("milestones", () => {
  it("nextMilestone finds the next threshold above the streak", () => {
    expect(nextMilestone(5)).toBe(7)
    expect(nextMilestone(0)).toBe(3)
  })

  it("hitMilestone is true exactly on a threshold", () => {
    expect(hitMilestone(7)).toBe(true)
    expect(hitMilestone(8)).toBe(false)
  })
})
