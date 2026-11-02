import clsx from "clsx"
import { Flame } from "lucide-react"
import { Checkbox } from "../ui/Checkbox"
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
      className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-hover"
      onClick={onClick}
      role="button"
    >
      <div
        className={clsx(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          categorySolidClass[habit.color],
        )}
      >
        <HabitIcon name={habit.icon} size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <p className={clsx("text-sm text-text transition-colors", done && "text-text-muted")}>{habit.name}</p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-text-muted">
          {streak > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <Flame size={11} className="text-accent" />
              {streak}
            </span>
          )}
          {habit.type === "amount" && (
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
          <button
            type="button"
            className={clsx(
              "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition-colors",
              done
                ? "border-accent bg-accent-soft text-accent"
                : "border-border text-text-muted hover:border-accent hover:text-accent",
            )}
          >
            +1
          </button>
        )}
      </div>
    </div>
  )
}
