import clsx from "clsx"
import { parseISO, differenceInMinutes, startOfDay, getHours, getMinutes } from "date-fns"
import { useCategories } from "../../hooks/useCategories"
import { eventsForDate, tasksForDate, type EventOccurrence } from "../../lib/agenda"
import { formatHuman, isToday, toDateKey } from "../../lib/date"
import { categorySolidClass } from "../../lib/categoryStyles"
import type { CalendarEvent, CategoryColor, Task } from "../../types"

const HOUR_HEIGHT = 52
const DAY_HEIGHT = HOUR_HEIGHT * 24

interface WeekViewProps {
  days: Date[]
  tasks: Task[]
  events: CalendarEvent[]
  timeFormat: "12h" | "24h"
  onSelectDay: (dateKey: string) => void
  onEditEvent: (event: CalendarEvent) => void
  onCreateEventAt: (dateKey: string, hour: number) => void
  onCreateAllDayAt: (dateKey: string) => void
}

interface LaneItem {
  occ: EventOccurrence
  lane: number
  lanes: number
}

function layoutLanes(occurrences: EventOccurrence[]): LaneItem[] {
  const timed = occurrences.filter((o) => !o.event.allDay)
  const sorted = [...timed].sort((a, b) => a.start.localeCompare(b.start))
  const laneEnds: string[] = []
  const placed: LaneItem[] = []

  for (const occ of sorted) {
    let lane = laneEnds.findIndex((end) => end <= occ.start)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(occ.end)
    } else {
      laneEnds[lane] = occ.end
    }
    placed.push({ occ, lane, lanes: 1 })
  }
  const totalLanes = Math.max(1, laneEnds.length)
  return placed.map((p) => ({ ...p, lanes: totalLanes }))
}

export function WeekView({
  days,
  tasks,
  events,
  timeFormat,
  onSelectDay,
  onEditEvent,
  onCreateEventAt,
  onCreateAllDayAt,
}: WeekViewProps) {
  const { categories } = useCategories()
  const categoryColor = (id: string | null): CategoryColor =>
    categories.find((c) => c.id === id)?.color ?? "slate"

  const now = new Date()
  const nowTop = (getHours(now) * 60 + getMinutes(now)) * (HOUR_HEIGHT / 60)

  return (
    <div className="overflow-x-auto">
    <div className="flex flex-col min-w-[640px] sm:min-w-0">
      <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-border sm:grid-cols-[56px_repeat(7,1fr)]">
        <div />
        {days.map((day) => {
          const key = toDateKey(day)
          return (
            <button
              key={key}
              onClick={() => onSelectDay(key)}
              className="flex flex-col items-center gap-0.5 border-l border-border py-2 transition-colors hover:bg-surface-hover"
            >
              <span className="text-[11px] uppercase tracking-wide text-text-muted">{formatHuman(day, "EEE")}</span>
              <span
                className={clsx(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium",
                  isToday(key) ? "bg-accent text-white" : "text-text",
                )}
              >
                {formatHuman(day, "d")}
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-border sm:grid-cols-[56px_repeat(7,1fr)]">
        <div className="py-1.5 text-center text-[10px] text-text-muted">Todo el día</div>
        {days.map((day) => {
          const key = toDateKey(day)
          const allDayEvents = eventsForDate(events, key).filter((o) => o.event.allDay)
          const dayTasks = tasksForDate(tasks, key)
          return (
            <div
              key={key}
              onClick={() => onCreateAllDayAt(key)}
              className="group flex min-h-[32px] cursor-pointer flex-col gap-1 border-l border-border p-1 transition-colors hover:bg-surface-hover"
              title="Añadir evento de todo el día"
            >
              {allDayEvents.map((o) => (
                <button
                  key={o.event.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    onEditEvent(o.event)
                  }}
                  className={clsx(
                    "truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium",
                    categorySolidClass[categoryColor(o.event.categoryId)],
                  )}
                >
                  {o.event.title}
                </button>
              ))}
              {dayTasks.length > 0 && (
                <span className="truncate rounded bg-surface-hover px-1.5 py-0.5 text-[11px] text-text-muted">
                  {dayTasks.length} tarea{dayTasks.length > 1 ? "s" : ""}
                </span>
              )}
              <span className="hidden text-center text-[11px] leading-none text-text-muted group-hover:block">+</span>
            </div>
          )
        })}
      </div>

      <div className="relative max-h-[60vh] overflow-y-auto">
        <div className="grid grid-cols-[48px_repeat(7,1fr)] sm:grid-cols-[56px_repeat(7,1fr)]" style={{ height: DAY_HEIGHT }}>
          <div className="relative">
            {Array.from({ length: 24 }).map((_, h) => (
              <div key={h} className="absolute right-1.5 -translate-y-1/2 text-[10px] text-text-muted" style={{ top: h * HOUR_HEIGHT }}>
                {timeFormat === "24h" ? `${h}:00` : h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`}
              </div>
            ))}
          </div>

          {days.map((day) => {
            const key = toDateKey(day)
            const occurrences = eventsForDate(events, key)
            const laneItems = layoutLanes(occurrences)
            return (
              <div
                key={key}
                className="relative border-l border-border"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const y = e.clientY - rect.top
                  const hour = Math.max(0, Math.min(23, Math.floor(y / HOUR_HEIGHT)))
                  onCreateEventAt(key, hour)
                }}
              >
                {Array.from({ length: 24 }).map((_, h) => (
                  <div key={h} className="absolute inset-x-0 border-t border-border/60" style={{ top: h * HOUR_HEIGHT }} />
                ))}

                {isToday(key) && (
                  <div className="absolute inset-x-0 z-10 border-t-2 border-danger" style={{ top: nowTop }}>
                    <span className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-danger shadow-soft" />
                  </div>
                )}

                {laneItems.map(({ occ, lane, lanes }) => {
                  const start = parseISO(occ.start)
                  const end = parseISO(occ.end)
                  const top = differenceInMinutes(start, startOfDay(start)) * (HOUR_HEIGHT / 60)
                  const height = Math.max(20, differenceInMinutes(end, start) * (HOUR_HEIGHT / 60))
                  const width = 100 / lanes
                  return (
                    <button
                      key={occ.event.id + occ.start}
                      onClick={(e) => {
                        e.stopPropagation()
                        onEditEvent(occ.event)
                      }}
                      className={clsx(
                        "absolute overflow-hidden rounded-md px-1.5 py-1 text-left text-[11px] font-medium shadow-soft",
                        categorySolidClass[categoryColor(occ.event.categoryId)],
                      )}
                      style={{
                        top,
                        height,
                        left: `${lane * width}%`,
                        width: `calc(${width}% - 2px)`,
                      }}
                    >
                      {occ.event.title}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
    </div>
  )
}
