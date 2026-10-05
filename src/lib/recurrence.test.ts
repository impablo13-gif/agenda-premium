import { describe, it, expect } from "vitest"
import { occursOnDate, occurrencesInRange } from "./recurrence"
import type { Recurrence } from "../types"

describe("occursOnDate", () => {
  it("daily: fires every day from startDate onward", () => {
    const r: Recurrence = { freq: "daily", interval: 1, startDate: "2026-01-01", until: null }
    expect(occursOnDate(r, "2026-01-01")).toBe(true)
    expect(occursOnDate(r, "2026-01-02")).toBe(true)
    expect(occursOnDate(r, "2025-12-31")).toBe(false) // before startDate
  })

  it("daily: respects interval > 1", () => {
    const r: Recurrence = { freq: "daily", interval: 3, startDate: "2026-01-01", until: null }
    expect(occursOnDate(r, "2026-01-01")).toBe(true) // +0
    expect(occursOnDate(r, "2026-01-02")).toBe(false) // +1
    expect(occursOnDate(r, "2026-01-03")).toBe(false) // +2
    expect(occursOnDate(r, "2026-01-04")).toBe(true) // +3
  })

  it("weekly: without byDay, repeats on startDate's weekday", () => {
    // 2026-01-05 is a Monday.
    const r: Recurrence = { freq: "weekly", interval: 1, startDate: "2026-01-05", until: null }
    expect(occursOnDate(r, "2026-01-05")).toBe(true) // Mon
    expect(occursOnDate(r, "2026-01-06")).toBe(false) // Tue
    expect(occursOnDate(r, "2026-01-12")).toBe(true) // next Mon
  })

  it("weekly: with byDay, fires on each selected weekday every interval", () => {
    // Mon=1, Wed=3, Fri=5 (0=Sunday)
    const r: Recurrence = { freq: "weekly", interval: 1, byDay: [1, 3, 5], startDate: "2026-01-05", until: null }
    expect(occursOnDate(r, "2026-01-05")).toBe(true) // Mon
    expect(occursOnDate(r, "2026-01-06")).toBe(false) // Tue
    expect(occursOnDate(r, "2026-01-07")).toBe(true) // Wed
    expect(occursOnDate(r, "2026-01-09")).toBe(true) // Fri
    expect(occursOnDate(r, "2026-01-10")).toBe(false) // Sat
  })

  it("weekly: interval 2 skips every other week", () => {
    const r: Recurrence = { freq: "weekly", interval: 2, byDay: [1], startDate: "2026-01-05", until: null }
    expect(occursOnDate(r, "2026-01-05")).toBe(true) // week 0
    expect(occursOnDate(r, "2026-01-12")).toBe(false) // week 1 — skipped
    expect(occursOnDate(r, "2026-01-19")).toBe(true) // week 2
  })

  it("monthly: fires on the same day-of-month", () => {
    const r: Recurrence = { freq: "monthly", interval: 1, startDate: "2026-01-15", until: null }
    expect(occursOnDate(r, "2026-01-15")).toBe(true)
    expect(occursOnDate(r, "2026-02-15")).toBe(true)
    expect(occursOnDate(r, "2026-02-14")).toBe(false)
  })

  it("monthly: clamps to the last day on shorter months (documented limitation)", () => {
    const r: Recurrence = { freq: "monthly", interval: 1, startDate: "2026-01-31", until: null }
    expect(occursOnDate(r, "2026-01-31")).toBe(true)
    // February 2026 has 28 days (2026 is not a leap year) — clamp, don't skip.
    expect(occursOnDate(r, "2026-02-28")).toBe(true)
    expect(occursOnDate(r, "2026-03-31")).toBe(true)
  })

  it("respects the until boundary (inclusive)", () => {
    const r: Recurrence = { freq: "daily", interval: 1, startDate: "2026-01-01", until: "2026-01-03" }
    expect(occursOnDate(r, "2026-01-03")).toBe(true)
    expect(occursOnDate(r, "2026-01-04")).toBe(false)
  })
})

describe("occurrencesInRange", () => {
  it("returns every matching date within [start, end] inclusive", () => {
    const r: Recurrence = { freq: "weekly", interval: 1, byDay: [1, 5], startDate: "2026-01-01", until: null }
    const dates = occurrencesInRange(r, "2026-01-01", "2026-01-14")
    expect(dates).toEqual(["2026-01-02", "2026-01-05", "2026-01-09", "2026-01-12"])
  })

  it("returns an empty array when nothing in the range matches", () => {
    const r: Recurrence = { freq: "monthly", interval: 1, startDate: "2026-06-15", until: null }
    expect(occurrencesInRange(r, "2026-01-01", "2026-01-31")).toEqual([])
  })
})
