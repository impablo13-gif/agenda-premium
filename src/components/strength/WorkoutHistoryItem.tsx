import { Dumbbell } from "lucide-react"
import { formatHuman, fromDateKey } from "../../lib/date"
import type { Workout } from "../../types"

interface WorkoutHistoryItemProps {
  workout: Workout
  onDelete: () => void
}

export function WorkoutHistoryItem({ workout, onDelete }: WorkoutHistoryItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Dumbbell size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text">{workout.dayName}</p>
        <p className="text-xs text-text-muted">
          {formatHuman(fromDateKey(workout.date), "d MMM")} · {workout.setCount} series
          {workout.volume > 0 && ` · ${workout.volume.toLocaleString("es-ES")} kg`}
          {workout.durationMin != null && ` · ${workout.durationMin} min`}
        </p>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="shrink-0 text-xs text-text-muted hover:text-danger"
        aria-label="Eliminar entreno"
      >
        Eliminar
      </button>
    </div>
  )
}
