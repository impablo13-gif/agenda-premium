import clsx from "clsx"
import { isSameMonth } from "date-fns"
import { useCategories } from "../../hooks/useCategories"
import { eventsForDate, tasksForDate } from "../../lib/agenda"
import { categoryDotClass } from "../../lib/categoryStyles"
import { formatHuman, isToday, toDateKey } from "../../lib/date"
import type { CalendarEvent, Task } from "../../types"

interface MonthViewProps {
  days: Date[]
  month: Date
  tasks: Task[]
  events: CalendarEvent[]
  selectedDateKey: string
  onSelectDate: (dateKey: string) => void
}

const WEEKDAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"]

export function MonthView({ days, month, tasks, events, selectedDateKey, onSelectDate }: MonthViewProps) {
  const { categories } = useCategories()

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-7 border-b border-border">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-2 text-center text-[11px] font-medium uppercase tracking-wide text-text-muted">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 auto-rows-fr">
        {days.map((day) => {
          const key = toDateKey(day)
          const dayTasks = tasksForDate(tasks, key)
          const dayEvents = eventsForDate(events, key)
          const colors = new Set<string>()
          dayTasks.forEach((t) => t.categoryId && colors.add(categories.find((c) => c.id === t.categoryId)?.color ?? ""))
          dayEvents.forEach((e) => e.event.categoryId && colors.add(categories.find((c) => c.id === e.event.categoryId)?.color ?? ""))

          return (
            <button
              key={key}
              onClick={() => onSelectDate(key)}
              className={clsx(
                "flex min-h-[72px] flex-col items-center gap-1 border-b border-l border-border py-1.5 transition-colors hover:bg-surface-hover sm:min-h-[96px]",
                !isSameMonth(day, month) && "opacity-40",
                selectedDateKey === key && "bg-accent-soft/60",
              )}
            >
              <span
                className={clsx(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                  isToday(key) ? "bg-accent text-white" : "text-text",
                )}
              >
                {formatHuman(day, "d")}
              </span>
              <div className="flex flex-wrap justify-center gap-0.5 px-1">
                {[...colors].slice(0, 4).map((color, i) => (
                  <span key={i} className={clsx("h-1.5 w-1.5 rounded-full", categoryDotClass[color as keyof typeof categoryDotClass] ?? "bg-cat-slate")} />
                ))}
              </div>
              {(dayTasks.length > 0 || dayEvents.length > 0) && (
                <span className="hidden text-[10px] text-text-muted sm:block">
                  {dayEvents.length + dayTasks.length} item{dayEvents.length + dayTasks.length > 1 ? "s" : ""}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
