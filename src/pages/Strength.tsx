import { useMemo, useState } from "react"
import { Plus, Dumbbell, Calculator } from "lucide-react"
import { RoutineDayForm } from "../components/strength/RoutineDayForm"
import { ScheduleGrid } from "../components/strength/ScheduleGrid"
import { SessionLogger } from "../components/strength/SessionLogger"
import { WorkoutHistoryItem } from "../components/strength/WorkoutHistoryItem"
import { ExerciseNameDatalist } from "../components/strength/ExerciseNameDatalist"
import { PlateCalculator } from "../components/strength/PlateCalculator"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { MetricCard } from "../components/ui/MetricCard"
import { SegmentedGauge } from "../components/charts/SegmentedGauge"
import { Sparkline } from "../components/charts/Sparkline"
import { useStrength } from "../hooks/useStrength"
import { emptyRoutine, plannedFor } from "../lib/strength"
import { todayKey, toDateKey, weekRange } from "../lib/date"
import type { RoutineDay } from "../types"

export function Strength() {
  const { routine, workouts, saveRoutine, ensureRoutine, addWorkout, deleteWorkout } = useStrength()
  const [editingDay, setEditingDay] = useState<RoutineDay | "new" | null>(null)
  const [loggingDay, setLoggingDay] = useState<RoutineDay | "manual" | null>(null)
  const [calculatorOpen, setCalculatorOpen] = useState(false)

  const today = todayKey()
  const planned = useMemo(() => plannedFor(today, routine, workouts), [today, routine, workouts])

  const weeklyGoal = routine ? routine.schedule.reduce((sum, ids) => sum + ids.length, 0) : 0
  const { start: weekStart, end: weekEnd } = useMemo(() => weekRange(new Date(), 1), [])
  const workoutsThisWeek = useMemo(() => {
    const startKey = toDateKey(weekStart)
    const endKey = toDateKey(weekEnd)
    return workouts.filter((w) => w.date >= startKey && w.date <= endKey).length
  }, [workouts, weekStart, weekEnd])
  const volumeTrend = useMemo(() => [...workouts].slice(0, 8).reverse().map((w) => w.volume), [workouts])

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
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Fuerza</h1>
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setCalculatorOpen(true)}>
          <Calculator size={15} />
          Discos
        </Button>
      </div>

      <div className="px-4 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-[auto_1fr]">
          <Card variant="hero" className="flex items-center gap-5">
            <SegmentedGauge
              pct={weeklyGoal > 0 ? (workoutsThisWeek / weeklyGoal) * 100 : 0}
              label={weeklyGoal > 0 ? `${workoutsThisWeek}/${weeklyGoal}` : String(workoutsThisWeek)}
              sublabel="esta semana"
              color="var(--color-mod-strength)"
              size={116}
              segmentCount={16}
            />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Fuerza</p>
              <p className="font-display text-xl font-semibold text-text">
                {weeklyGoal > 0 && workoutsThisWeek >= weeklyGoal ? "Semana completada" : "Vas a por ello"}
              </p>
              {volumeTrend.length > 1 && (
                <div className="mt-2 flex items-center gap-2">
                  <Sparkline values={volumeTrend} width={90} height={26} className="text-mod-strength" />
                  <span className="text-xs text-text-muted">volumen últimas sesiones</span>
                </div>
              )}
            </div>
          </Card>

          <MetricCard
            label="Entrenos totales"
            value={String(workouts.length)}
            icon={Dumbbell}
            module="strength"
          />
        </div>

        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Hoy</h2>
          {planned.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-4 py-5 text-center">
              <p className="text-sm text-text-muted">Nada programado para hoy.</p>
              <Button variant="secondary" size="sm" onClick={() => setLoggingDay("manual")}>
                Registrar entreno libre
              </Button>
            </div>
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {planned.map((p) => (
                <div key={p.dayId} className="flex items-center justify-between px-4 py-3">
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
            </Card>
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
              <Card variant="default" className="mb-3 divide-y divide-border p-0">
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
              </Card>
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
            <p className="rounded-2xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
              Sin entrenos registrados todavía.
            </p>
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {workouts.slice(0, 15).map((w) => (
                <WorkoutHistoryItem key={w.id} workout={w} onDelete={() => deleteWorkout(w.id)} />
              ))}
            </Card>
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

      <PlateCalculator open={calculatorOpen} onClose={() => setCalculatorOpen(false)} />
    </div>
  )
}
