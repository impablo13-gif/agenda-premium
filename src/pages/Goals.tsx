import { useMemo, useState } from "react"
import { Plus, Target, CheckCircle2 } from "lucide-react"
import { GoalCard } from "../components/goals/GoalCard"
import { GoalForm } from "../components/goals/GoalForm"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { MetricCard } from "../components/ui/MetricCard"
import { RadialProgress } from "../components/charts/RadialProgress"
import { useGoals } from "../hooks/useGoals"
import { useHabits } from "../hooks/useHabits"
import { sortGoals } from "../lib/goals"
import { averageGoalProgress } from "../lib/insights"
import type { Goal } from "../types"

export function Goals() {
  const { goals, loading, addGoal, updateGoal, deleteGoal, setGoalStatus } = useGoals()
  const { habits, logs } = useHabits()
  const [editingGoal, setEditingGoal] = useState<Goal | "new" | null>(null)

  const sorted = useMemo(() => sortGoals(goals), [goals])
  const activeGoals = useMemo(() => goals.filter((g) => g.status === "active"), [goals])
  const doneCount = goals.filter((g) => g.status === "done").length
  const habitsById = useMemo(() => Object.fromEntries(habits.map((h) => [h.id, h])), [habits])
  const avgProgress = useMemo(() => averageGoalProgress(activeGoals, habitsById, logs), [activeGoals, habitsById, logs])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Objetivos</h1>
      </div>

      <div className="px-4 sm:px-6">
        {activeGoals.length > 0 && (
          <div className="mb-6 grid gap-3 sm:grid-cols-[auto_1fr]">
            <Card variant="hero" className="flex items-center gap-5">
              <RadialProgress
                pct={avgProgress ?? 0}
                label={avgProgress != null ? `${avgProgress}%` : "—"}
                sublabel="progreso medio"
                color="var(--color-mod-goals)"
                size={112}
                strokeWidth={10}
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Objetivos</p>
                <p className="font-display text-xl font-semibold text-text">
                  {activeGoals.length} activo{activeGoals.length === 1 ? "" : "s"}
                </p>
              </div>
            </Card>
            <MetricCard label="Cumplidos" value={String(doneCount)} icon={CheckCircle2} module="goals" />
          </div>
        )}

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Todos</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingGoal("new")}>
              <Plus size={14} />
              Objetivo
            </Button>
          </div>
          {!loading && sorted.length === 0 ? (
            <EmptyState
              icon={Target}
              title="Sin objetivos todavía"
              description="Define uno anual, trimestral, mensual o semanal y sigue su progreso."
            />
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {sorted.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  linkedHabit={habits.find((h) => h.id === goal.linkedHabitId)}
                  habitLogs={logs[goal.linkedHabitId ?? ""] ?? {}}
                  onClick={() => setEditingGoal(goal)}
                  onToggleDone={() => setGoalStatus(goal.id, goal.status === "done" ? "active" : "done")}
                />
              ))}
            </Card>
          )}
        </section>
      </div>

      <GoalForm
        key={editingGoal === "new" ? "new" : editingGoal ? editingGoal.id : "closed"}
        open={editingGoal !== null}
        onClose={() => setEditingGoal(null)}
        initial={editingGoal && editingGoal !== "new" ? editingGoal : undefined}
        onSave={(fields) =>
          editingGoal !== "new" && editingGoal ? updateGoal(editingGoal.id, fields) : addGoal(fields)
        }
        onDelete={
          editingGoal && editingGoal !== "new"
            ? () => {
                deleteGoal(editingGoal.id)
                setEditingGoal(null)
              }
            : undefined
        }
      />
    </div>
  )
}
