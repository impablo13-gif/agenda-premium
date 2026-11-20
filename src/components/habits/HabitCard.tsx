import clsx from "clsx"
import { Flame } from "lucide-react"
import { Checkbox } from "../ui/Checkbox"
import { RadialProgress } from "../charts/RadialProgress"
import { HabitIcon } from "../../lib/habitIcons"
import { categorySolidClass } from "../../lib/categoryStyles"
import { isCompletedOn } from "../../lib/habits"
import type { Habit } from "../../types"

interface HabitCardProps {
  habit: Habit
  value: number
  streak: number
  /** Increments (or, once the target is already met, resets) today's logged value. */
  onStep: () => void
  onClick: () => void
}

export function HabitCard({ habit, value, streak, onStep, onClick }: HabitCardProps) {
  const done = isCompletedOn(habit, value)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      className="group flex items-center gap-3 rounded-lg px-2 py-2.5 outline-none transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover"
    >
      <div
        className={clsx(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200",
          categorySolidClass[habit.color],
          done && "scale-105",
        )}
      >
        <HabitIcon name={habit.icon} size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <p className={clsx("text-sm text-text transition-colors", done && "text-text-muted")}>{habit.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">
          {streak > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-accent-soft px-1.5 py-0.5 font-numeric text-accent">
              <Flame size={11} />
              {streak}
            </span>
          )}
          {habit.type === "amount" && !done && (
            <span>
              {value}/{habit.target} {habit.unit}
            </span>
          )}
        </div>
      </div>
      <div
        onClick={(e) => {
          e.stopPropagation()
          onStep()
        }}
      >
        {habit.type === "check" ? (
          <Checkbox checked={done} onChange={onStep} />
        ) : (
          <button type="button" className="relative flex h-9 w-9 items-center justify-center" aria-label={`${habit.name}: ${value} de ${habit.target}`}>
            <RadialProgress
              pct={Math.min(100, (value / habit.target) * 100)}
              size={36}
              strokeWidth={3}
              color={done ? "var(--color-success)" : "var(--color-accent)"}
              label={String(value)}
            />
          </button>
        )}
      </div>
    </div>
  )
}
