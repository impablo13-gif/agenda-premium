import { describe, it, expect } from "vitest"
import { afterStudy, afterReview, dueBucket, emptyProgress, masteryOf, neto, searchTemas, testAccuracy } from "./study"
import type { Tema, TemaProgress, TestResult } from "../types"

function makeTema(overrides: Partial<Tema> = {}): Tema {
  return { id: "G01", bloque: "G-I", parte: "general", num: "1", titulo: "Test", ej: "T1A", prio: 1, why: "", deps: [], ...overrides }
}

describe("afterStudy / afterReview (SRS)", () => {
  it("schedules the first review 1 day after initial study", () => {
    const p = afterStudy(emptyProgress(), "2026-01-01", 30)
    expect(p.studied).toBe(true)
    expect(p.due).toBe("2026-01-02")
    expect(p.step).toBe(0)
  })

  it("an easy review skips two steps forward, pushing the due date further out", () => {
    const studied = afterStudy(emptyProgress(), "2026-01-01", 30)
    const reviewed = afterReview(studied, "2026-01-02", 10, "facil")
    expect(reviewed.step).toBe(2) // 0 -> +2
    expect(reviewed.due).toBe("2026-01-09") // step 2 -> 7-day interval from 2026-01-02
    expect(reviewed.reviewsDone).toBe(1)
  })

  it("a hard review steps back (never below 0)", () => {
    const studied = afterStudy(emptyProgress(), "2026-01-01", 30)
    const reviewed = afterReview(studied, "2026-01-02", 10, "dificil")
    expect(reviewed.step).toBe(0) // max(0-1, 0)
  })

  it("accumulates minutes across study and review", () => {
    const studied = afterStudy(emptyProgress(), "2026-01-01", 30)
    const reviewed = afterReview(studied, "2026-01-02", 15)
    expect(reviewed.minutes).toBe(45)
  })
})

describe("dueBucket", () => {
  it("is null for an unstudied tema", () => {
    expect(dueBucket(undefined, "2026-01-05")).toBeNull()
    expect(dueBucket(emptyProgress(), "2026-01-05")).toBeNull()
  })

  it("buckets today-or-overdue as 'hoy'", () => {
    const p: TemaProgress = { ...emptyProgress(), studied: true, due: "2026-01-04" }
    expect(dueBucket(p, "2026-01-05")).toBe("hoy")
  })

  it("buckets within 3 days as 'proximo', further out as 'aldia'", () => {
    const soon: TemaProgress = { ...emptyProgress(), studied: true, due: "2026-01-07" }
    const later: TemaProgress = { ...emptyProgress(), studied: true, due: "2026-01-20" }
    expect(dueBucket(soon, "2026-01-05")).toBe("proximo")
    expect(dueBucket(later, "2026-01-05")).toBe("aldia")
  })
})

describe("neto / testAccuracy", () => {
  it("computes net score as hits minus misses/4", () => {
    expect(neto({ correct: 8, wrong: 4 })).toBe(7)
  })

  it("weights recent tests more heavily and returns null with no tests", () => {
    expect(testAccuracy([], "2026-01-10", 30)).toBeNull()
    const tests: TestResult[] = [
      { id: "t1", date: "2026-01-10", temaId: "G01", total: 10, correct: 10, wrong: 0, blank: 0, createdAt: 0 },
    ]
    expect(testAccuracy(tests, "2026-01-10", 30)).toBeCloseTo(1, 5)
  })
})

describe("masteryOf", () => {
  it("is 'sin' (unstudied) when there's no progress yet", () => {
    const m = masteryOf(makeTema(), undefined, [], "2026-01-10")
    expect(m.estado).toBe("sin")
    expect(m.dominio).toBe(0)
  })

  it("rises toward 'dominado' with good, recent, well-reviewed test results", () => {
    const tema = makeTema()
    const p: TemaProgress = {
      ...emptyProgress(),
      studied: true,
      lastStudied: "2026-01-09",
      reviewsDone: 4,
    }
    const tests: TestResult[] = [
      { id: "t1", date: "2026-01-09", temaId: "G01", total: 10, correct: 10, wrong: 0, blank: 0, createdAt: 0 },
    ]
    const m = masteryOf(tema, p, tests, "2026-01-10")
    expect(m.estado).toBe("dominado")
  })

  it("falls back to self-reported feelings when there are no tests yet", () => {
    const tema = makeTema()
    const p: TemaProgress = { ...emptyProgress(), studied: true, lastStudied: "2026-01-10", lastFeelings: ["facil", "facil"] }
    const m = masteryOf(tema, p, [], "2026-01-10")
    expect(m.motivos.some((s) => s.includes("sensaciones"))).toBe(true)
  })
})

describe("searchTemas", () => {
  const temas = [
    makeTema({ id: "G01", num: "1", titulo: "La Constitución Española de 1978" }),
    makeTema({ id: "G02", num: "2", titulo: "Organización territorial del Estado", ej: "T2B" }),
  ]

  it("returns everything for an empty or blank query", () => {
    expect(searchTemas(temas, "")).toEqual(temas)
    expect(searchTemas(temas, "   ")).toEqual(temas)
  })

  it("matches by title, case and accent insensitively", () => {
    expect(searchTemas(temas, "constitucion")).toEqual([temas[0]])
    expect(searchTemas(temas, "ESTADO")).toEqual([temas[1]])
  })

  it("matches by tema number or exam reference", () => {
    expect(searchTemas(temas, "T2B")).toEqual([temas[1]])
  })

  it("returns nothing when no tema matches", () => {
    expect(searchTemas(temas, "derecho mercantil")).toEqual([])
  })
})
