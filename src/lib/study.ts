import { differenceInCalendarDays } from "date-fns"
import { addDays, fromDateKey, toDateKey } from "./date"
import type { StudyFeeling, Tema, TemaProgress, TestResult } from "../types"

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

/** Matches a free-text query against a tema's number, title and exam reference. Empty query matches everything. */
export function searchTemas(temas: Tema[], query: string): Tema[] {
  const q = normalize(query.trim())
  if (!q) return temas
  return temas.filter((t) => normalize(`${t.num} ${t.titulo} ${t.ej}`).includes(q))
}

function diffDays(a: string, b: string): number {
  return differenceInCalendarDays(fromDateKey(a), fromDateKey(b))
}

// --- Spaced repetition (ported from the standalone "opo-a1" study app) -----

/** Spaced-repetition intervals, in days. */
export const SRS_STEPS = [1, 3, 7, 16, 35]

export function emptyProgress(): TemaProgress {
  return {
    studied: false,
    firstStudied: null,
    lastStudied: null,
    minutes: 0,
    step: 0,
    due: null,
    reviewsDone: 0,
    difficulty: 0.5,
    lastFeelings: [],
  }
}

const FEEL_VALUE: Record<StudyFeeling, number> = { facil: 0.2, normal: 0.5, dificil: 0.85 }

export function intervalFor(step: number): number {
  return SRS_STEPS[Math.min(step, SRS_STEPS.length - 1)]
}

function applyFeeling(p: TemaProgress, f?: StudyFeeling): TemaProgress {
  if (!f) return p
  return {
    ...p,
    difficulty: p.difficulty * 0.5 + FEEL_VALUE[f] * 0.5,
    lastFeelings: [...p.lastFeelings, f].slice(-5),
  }
}

/** First study (or a fresh pass): schedules the first review. */
export function afterStudy(p: TemaProgress, date: string, minutes: number, f?: StudyFeeling): TemaProgress {
  const base = applyFeeling(p, f)
  const step = base.studied ? base.step : 0
  return {
    ...base,
    studied: true,
    firstStudied: base.firstStudied ?? date,
    lastStudied: date,
    minutes: base.minutes + minutes,
    step,
    due: toDateKey(addDays(fromDateKey(date), intervalFor(step))),
  }
}

/** A review: "easy" skips a step forward, "hard" steps back one. */
export function afterReview(p: TemaProgress, date: string, minutes: number, f: StudyFeeling = "normal"): TemaProgress {
  const base = applyFeeling(p, f)
  const step = f === "facil" ? base.step + 2 : f === "dificil" ? Math.max(base.step - 1, 0) : base.step + 1
  return {
    ...base,
    studied: true,
    lastStudied: date,
    minutes: base.minutes + minutes,
    reviewsDone: base.reviewsDone + 1,
    step,
    due: toDateKey(addDays(fromDateKey(date), intervalFor(step))),
  }
}

export type DueBucket = "hoy" | "proximo" | "aldia"

export function dueBucket(p: TemaProgress | undefined, today: string): DueBucket | null {
  if (!p?.studied || !p.due) return null
  if (p.due <= today) return "hoy"
  return p.due <= toDateKey(addDays(fromDateKey(today), 3)) ? "proximo" : "aldia"
}

// --- Mastery (ported from mastery.ts) ---------------------------------------

export interface MasteryWeights {
  cobertura: number
  precision: number
  repasos: number
  /** Forgetting half-life, in days. */
  halfLife: number
}

export const DEFAULT_MASTERY_WEIGHTS: MasteryWeights = { cobertura: 0.3, precision: 0.45, repasos: 0.15, halfLife: 30 }

const FEEL_PROXY: Record<StudyFeeling, number> = { facil: 0.8, normal: 0.6, dificil: 0.35 }

export type MasteryState = "sin" | "debil" | "progreso" | "dominado"

export const MASTERY_STATE_LABEL: Record<MasteryState, string> = {
  sin: "Sin estudiar",
  debil: "Débil",
  progreso: "En progreso",
  dominado: "Dominado",
}

/** Independent dimensions (never a single opaque score), plus the reasons why. */
export interface Mastery {
  estado: MasteryState
  dominio: number
  importancia: number
  recenciaDias: number | null
  motivos: string[]
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/** Net score per the official rules: hits - misses/4. */
export function neto(t: Pick<TestResult, "correct" | "wrong">): number {
  return t.correct - t.wrong / 4
}

export function testAccuracy(tests: TestResult[], today: string, halfLife: number): number | null {
  let num = 0
  let den = 0
  for (const t of tests) {
    if (t.total <= 0) continue
    const w = t.total * Math.pow(0.5, Math.max(0, diffDays(today, t.date)) / halfLife)
    num += w * clamp(neto(t) / t.total)
    den += w
  }
  return den > 0 ? num / den : null
}

export function masteryOf(
  tema: Tema,
  p: TemaProgress | undefined,
  tests: TestResult[],
  today: string,
  w: MasteryWeights = DEFAULT_MASTERY_WEIGHTS,
): Mastery {
  const importancia = (5 - tema.prio) / 4
  if (!p?.studied) {
    return { estado: "sin", dominio: 0, importancia, recenciaDias: null, motivos: ["Todavía no lo has estudiado."] }
  }

  const temaTests = tests.filter((t) => t.temaId === tema.id)
  let precision = testAccuracy(temaTests, today, w.halfLife)
  let fuente: "tests" | "sensaciones" | "ninguna" = "tests"
  let confianza = 1
  if (precision === null) {
    const fs = p.lastFeelings
    precision = fs.length ? fs.reduce((a, f) => a + FEEL_PROXY[f], 0) / fs.length : 0.5
    fuente = fs.length ? "sensaciones" : "ninguna"
    confianza = 0.6
  }

  const recenciaDias = p.lastStudied ? Math.max(0, diffDays(today, p.lastStudied)) : null
  const hl = w.halfLife * (1 + p.reviewsDone * 0.5)
  const retencion = recenciaDias === null ? 1 : Math.pow(0.5, recenciaDias / hl)

  const prec = w.precision * precision * confianza
  const rep = w.repasos * clamp(p.reviewsDone / 4)
  const maxBase = w.cobertura + w.precision + w.repasos
  const base = (w.cobertura + prec + rep) / maxBase
  const dominio = clamp(base * (0.4 + 0.6 * retencion))
  const estado: MasteryState = dominio < 0.45 ? "debil" : dominio < 0.72 ? "progreso" : "dominado"

  const motivos: string[] = []
  if (fuente === "tests") motivos.push(`Precisión ponderada en tests: ${Math.round(precision * 100)} %.`)
  else if (fuente === "sensaciones") motivos.push("Aún sin tests: la precisión se estima con tus sensaciones.")
  if (recenciaDias !== null && recenciaDias > 7) motivos.push(`Llevas ${recenciaDias} días sin tocarlo.`)
  if (p.reviewsDone) motivos.push(`${p.reviewsDone} repaso${p.reviewsDone > 1 ? "s" : ""} completado${p.reviewsDone > 1 ? "s" : ""}.`)

  return { estado, dominio, importancia, recenciaDias, motivos }
}
