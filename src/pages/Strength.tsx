import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { RoutineDayForm } from "../components/strength/RoutineDayForm"
import { ScheduleGrid } from "../components/strength/ScheduleGrid"
import { SessionLogger } from "../components/strength/SessionLogger"
import { WorkoutHistoryItem } from "../components/strength/WorkoutHistoryItem"
import { ExerciseNameDatalist } from "../components/strength/ExerciseNameDatalist"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { useStrength } from "../hooks/useStrength"
import { emptyRoutine, plannedFor } from "../lib/strength"
import { todayKey } from "../lib/date"
import type { RoutineDay } from "../types"

export function Strength() {
  const { routine, workouts, saveRoutine, ensureRoutine, addWorkout, deleteWorkout } = useStrength()
  const [editingDay, setEditingDay] = useState<RoutineDay | "new" | null>(null)
  const [loggingDay, setLoggingDay] = useState<RoutineDay | "manual" | null>(null)

  const today = todayKey()
  const planned = useMemo(() => plannedFor(today, routine, workouts), [today, routine, workouts])

  async function handleSaveDay(day: RoutineDay) {
    const current = routine ?? emptyRoutine()
    const exists = current.days.some((d) => d.id === day.id)
    const days = exists ? current.days.map((d) => (d.id === day.id ? day : d)) : [...current.days, day]
    await saveRoutine({ ...current, days })
  }

  async function handleDeleteDay(dayId: string) {
    if (!routine) return
    await saveRoutine({
      ...routine,
      days: routine.days.filter((d) => d.id !== dayId),
      schedule: routine.schedule.map((ids) => ids.filter((id) => id !== dayId)),
    })
    setEditingDay(null)
  }

  async function handleAddDay() {
    if (!routine) await ensureRoutine()
    setEditingDay("new")
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <ExerciseNameDatalist />
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Fuerza</h1>
      </div>

      <div className="px-4 sm:px-6">
        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Hoy</h2>
          {planned.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-5 text-center">
              <p className="text-sm text-text-muted">Nada programado para hoy.</p>
              <Button variant="secondary" size="sm" onClick={() => setLoggingDay("manual")}>
                Registrar entreno libre
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {planned.map((p) => (
                <div
                  key={p.dayId}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-text">{p.day.name}</p>
                    {p.day.focus && <p className="text-xs text-text-muted">{p.day.focus}</p>}
                  </div>
                  {p.done ? (
                    <span className="text-xs font-medium text-success">Hecho</span>
                  ) : (
                    <Button variant="primary" size="sm" onClick={() => setLoggingDay(p.day)}>
                      Empezar
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Rutina</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={handleAddDay}>
              <Plus size={14} />
              Día
            </Button>
          </div>
          {!routine || routine.days.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="Sin días de rutina todavía"
              description="Crea un día (p. ej. «Tren superior») con sus ejercicios para poder programarlo en la semana."
            />
          ) : (
            <>
              <div className="mb-3 divide-y divide-border rounded-xl border border-border bg-surface">
                {routine.days.map((day) => (
                  <button
                    key={day.id}
                    onClick={() => setEditingDay(day)}
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-surface-hover"
                  >
                    <div>
                      <p className="text-sm text-text">{day.name}</p>
                      <p className="text-xs text-text-muted">
                        {day.exercises.length} ejercicio{day.exercises.length === 1 ? "" : "s"}
                        {day.focus && ` · ${day.focus}`}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <ScheduleGrid
                days={routine.days}
                schedule={routine.schedule}
                onChange={(schedule) => saveRoutine({ ...routine, schedule })}
              />
            </>
          )}
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Historial</h2>
          {workouts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
              Sin entrenos registrados todavía.
            </p>
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {workouts.slice(0, 15).map((w) => (
                <WorkoutHistoryItem key={w.id} workout={w} onDelete={() => deleteWorkout(w.id)} />
              ))}
            </div>
          )}
        </section>
      </div>

      <RoutineDayForm
        key={editingDay === "new" ? "new" : editingDay ? editingDay.id : "closed"}
        open={editingDay !== null}
        onClose={() => setEditingDay(null)}
        initial={editingDay && editingDay !== "new" ? editingDay : undefined}
        onSave={handleSaveDay}
        onDelete={editingDay && editingDay !== "new" ? () => handleDeleteDay(editingDay.id) : undefined}
      />

      {loggingDay && (
        <SessionLogger
          key={loggingDay === "manual" ? "manual" : loggingDay.id}
          open
          onClose={() => setLoggingDay(null)}
          dateKey={today}
          plannedDay={loggingDay === "manual" ? null : loggingDay}
          dayId={loggingDay === "manual" ? null : loggingDay.id}
          workouts={workouts}
          onFinish={addWorkout}
        />
      )}
    </div>
  )
}
