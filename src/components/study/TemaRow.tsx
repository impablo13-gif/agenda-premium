import clsx from "clsx"
import { MASTERY_STATE_LABEL, masteryOf } from "../../lib/study"
import { todayKey } from "../../lib/date"
import type { Tema, TemaProgress, TestResult } from "../../types"

const STATE_DOT_CLASS: Record<string, string> = {
  sin: "bg-text-muted",
  debil: "bg-danger",
  progreso: "bg-cat-ochre",
  dominado: "bg-success",
}

interface TemaRowProps {
  tema: Tema
  progress: TemaProgress | undefined
  tests: TestResult[]
  onClick: () => void
}

export function TemaRow({ tema, progress, tests, onClick }: TemaRowProps) {
  const mastery = masteryOf(tema, progress, tests, todayKey())

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <span className={clsx("h-2 w-2 shrink-0 rounded-full", STATE_DOT_CLASS[mastery.estado])} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-text">
          {tema.num}. {tema.titulo}
        </p>
      </div>
      <span className="shrink-0 text-xs text-text-muted">{MASTERY_STATE_LABEL[mastery.estado]}</span>
    </button>
  )
}
