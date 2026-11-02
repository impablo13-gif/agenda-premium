import clsx from "clsx"
import { Check } from "lucide-react"
import { GOAL_SCALE_LABEL, goalProgress } from "../../lib/goals"
import { formatHuman, fromDateKey } from "../../lib/date"
import type { Goal, Habit } from "../../types"

interface GoalCardProps {
  goal: Goal
  linkedHabit: Habit | undefined
  habitLogs: Record<string, number>
  onClick: () => void
  onToggleDone: () => void
}

export function GoalCard({ goal, linkedHabit, habitLogs, onClick, onToggleDone }: GoalCardProps) {
  const progress = goalProgress(goal, linkedHabit, habitLogs)
  const done = goal.status === "done"

  return (
    <div className="flex items-start gap-3 rounded-lg px-2 py-2.5">
      <button
        type="button"
        onClick={onToggleDone}
        aria-label={done ? "Reabrir objetivo" : "Marcar como cumplido"}
        className={clsx(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
          done ? "border-success bg-success text-white" : "border-border text-transparent hover:border-accent",
        )}
      >
        <Check size={12} strokeWidth={3} />
      </button>
      <button onClick={onClick} className="min-w-0 flex-1 text-left">
        <p className={clsx("text-sm text-text", done && "text-text-muted line-through")}>{goal.title}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
          <span>{GOAL_SCALE_LABEL[goal.scale]}</span>
          {goal.area && <span>· {goal.area}</span>}
          {goal.targetDate && <span>· {formatHuman(fromDateKey(goal.targetDate), "d MMM")}</span>}
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-hover">
          <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
      </button>
      <span className="mt-0.5 shrink-0 text-xs font-medium text-text-muted">{progress}%</span>
    </div>
  )
}
