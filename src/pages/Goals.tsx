import { useMemo, useState } from "react"
import { Plus, Target } from "lucide-react"
import { GoalCard } from "../components/goals/GoalCard"
import { GoalForm } from "../components/goals/GoalForm"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { useGoals } from "../hooks/useGoals"
import { useHabits } from "../hooks/useHabits"
import { sortGoals } from "../lib/goals"
import type { Goal } from "../types"

export function Goals() {
  const { goals, loading, addGoal, updateGoal, deleteGoal, setGoalStatus } = useGoals()
  const { habits, logs } = useHabits()
  const [editingGoal, setEditingGoal] = useState<Goal | "new" | null>(null)

  const sorted = useMemo(() => sortGoals(goals), [goals])
  const activeCount = goals.filter((g) => g.status === "active").length

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Objetivos</h1>
      </div>

      <div className="px-4 sm:px-6">
        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              {activeCount} activo{activeCount === 1 ? "" : "s"}
            </h2>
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
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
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
            </div>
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
