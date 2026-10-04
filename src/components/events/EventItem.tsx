import { CategoryDot } from "../ui/Badge"
import { useCategories } from "../../hooks/useCategories"
import { formatTime } from "../../lib/date"
import type { CalendarEvent } from "../../types"

interface EventItemProps {
  event: CalendarEvent
  timeFormat: "12h" | "24h"
  onClick: () => void
}

export function EventItem({ event, timeFormat, onClick }: EventItemProps) {
  const { categories } = useCategories()
  const category = categories.find((c) => c.id === event.categoryId)

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <div className="w-16 shrink-0 text-xs text-text-muted">
        {event.allDay ? "Todo el día" : formatTime(event.start, timeFormat)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text">{event.title}</p>
      </div>
      {category && <CategoryDot color={category.color} />}
    </button>
  )
}
