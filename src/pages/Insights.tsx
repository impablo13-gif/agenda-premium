import { useMemo } from "react"
import { StatCard } from "../components/insights/StatCard"
import { useTasks } from "../hooks/useTasks"
import { useHabits } from "../hooks/useHabits"
import { useFinance } from "../hooks/useFinance"
import { useStrength } from "../hooks/useStrength"
import { useStudy } from "../hooks/useStudy"
import { useGoals } from "../hooks/useGoals"
import { useNutrition } from "../hooks/useNutrition"
import { useProfile } from "../hooks/useProfile"
import {
  taskWeekSummary,
  habitWeekRate,
  workoutsInRange,
  temasTouchedInRange,
  nutritionDaysLogged,
  averageGoalProgress,
} from "../lib/insights"
import { monthResult, formatEUR } from "../lib/finance"
import { todayKey, toDateKey, weekRange } from "../lib/date"

export function Insights() {
  const { profile } = useProfile()
  const { tasks } = useTasks()
  const { habits, logs: habitLogs } = useHabits()
  const { transactions } = useFinance()
  const { workouts } = useStrength()
  const { progress: studyProgress } = useStudy()
  const { goals } = useGoals()
  const { entries: nutritionEntries } = useNutrition()

  const weekStartsOn = profile?.weekStartsOn ?? 1
  const today = todayKey()
  const { start, end, days } = useMemo(() => weekRange(new Date(), weekStartsOn), [weekStartsOn])
  const weekDayKeys = useMemo(() => days.map(toDateKey), [days])
  const startKey = toDateKey(start)
  const endKey = toDateKey(end)

  const taskStats = useMemo(() => taskWeekSummary(tasks, weekDayKeys), [tasks, weekDayKeys])
  const habitRate = useMemo(() => habitWeekRate(habits, habitLogs, today), [habits, habitLogs, today])
  const workoutCount = useMemo(() => workoutsInRange(workouts, startKey, endKey), [workouts, startKey, endKey])
  const temasCount = useMemo(() => temasTouchedInRange(studyProgress, startKey, endKey), [studyProgress, startKey, endKey])
  const nutritionDays = useMemo(() => nutritionDaysLogged(nutritionEntries, startKey, endKey), [nutritionEntries, startKey, endKey])
  const goalsAvg = useMemo(() => {
    const habitsById = Object.fromEntries(habits.map((h) => [h.id, h]))
    return averageGoalProgress(goals, habitsById, habitLogs)
  }, [goals, habits, habitLogs])
  const month = today.slice(0, 7)
  const finance = useMemo(() => monthResult(transactions, month), [transactions, month])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Resumen</h1>
        <p className="text-sm text-text-muted">Esta semana, de un vistazo.</p>
      </div>

      <div className="px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Tareas"
            value={`${taskStats.done}/${taskStats.total}`}
            detail="completadas esta semana"
            pct={taskStats.total > 0 ? Math.round((taskStats.done / taskStats.total) * 100) : null}
          />
          <StatCard
            label="Hábitos"
            value={habitRate != null ? `${Math.round(habitRate * 100)}%` : "—"}
            detail="cumplimiento (7 días)"
            pct={habitRate != null ? Math.round(habitRate * 100) : null}
          />
          <StatCard label="Entrenos" value={String(workoutCount)} detail="registrados esta semana" />
          <StatCard label="Estudio" value={String(temasCount)} detail="temas tocados esta semana" />
          <StatCard
            label="Nutrición"
            value={`${nutritionDays}/7`}
            detail="días con diario"
            pct={Math.round((nutritionDays / 7) * 100)}
          />
          <StatCard
            label="Objetivos"
            value={goalsAvg != null ? `${goalsAvg}%` : "—"}
            detail="progreso medio activo"
            pct={goalsAvg}
          />
        </div>

        <div className="mt-3 rounded-xl border border-border bg-surface p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Finanzas este mes</p>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Ingresos</span>
            <span className="font-medium text-success">+{formatEUR(finance.income)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Gastos</span>
            <span className="font-medium text-danger">−{formatEUR(finance.expenses)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-border pt-1.5 text-sm">
            <span className="font-medium text-text">Ahorro</span>
            <span className="font-semibold text-text">{formatEUR(finance.savings)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
