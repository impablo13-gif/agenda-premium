import { X } from "lucide-react"
import { Select } from "../ui/Select"
import type { RoutineDay } from "../../types"

const WEEKDAY_LABELS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

interface ScheduleGridProps {
  days: RoutineDay[]
  schedule: string[][]
  onChange: (schedule: string[][]) => void
}

export function ScheduleGrid({ days, schedule, onChange }: ScheduleGridProps) {
  function addToWeekday(weekday: number, dayId: string) {
    if (!dayId || schedule[weekday].includes(dayId)) return
    const next = schedule.map((ids, i) => (i === weekday ? [...ids, dayId] : ids))
    onChange(next)
  }
  function removeFromWeekday(weekday: number, dayId: string) {
    const next = schedule.map((ids, i) => (i === weekday ? ids.filter((id) => id !== dayId) : ids))
    onChange(next)
  }

  if (days.length === 0) {
    return <p className="text-sm text-text-muted">Crea un día de rutina para poder programarlo en la semana.</p>
  }

  return (
    <div className="flex flex-col gap-2">
      {WEEKDAY_LABELS.map((label, weekday) => {
        const assigned = schedule[weekday] ?? []
        const available = days.filter((d) => !assigned.includes(d.id))
        return (
          <div key={label} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
            <span className="w-24 shrink-0 text-sm text-text-muted">{label}</span>
            <div className="flex flex-1 flex-wrap items-center gap-1.5">
              {assigned.map((dayId) => {
                const day = days.find((d) => d.id === dayId)
                if (!day) return null
                return (
                  <span
                    key={dayId}
                    className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
                  >
                    {day.name}
                    <button
                      type="button"
                      onClick={() => removeFromWeekday(weekday, dayId)}
                      aria-label={`Quitar ${day.name} de ${label}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                )
              })}
              {available.length > 0 && (
                <Select
                  value=""
                  onChange={(e) => addToWeekday(weekday, e.target.value)}
                  className="h-7 w-auto min-w-24 py-0 text-xs"
                >
                  <option value="">+ Añadir</option>
                  {available.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
