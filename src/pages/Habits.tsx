import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { DateNav } from "../components/layout/DateNav"
import { HabitCard } from "../components/habits/HabitCard"
import { HabitForm } from "../components/habits/HabitForm"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { HeatmapStrip } from "../components/charts/HeatmapStrip"
import { useUIStore } from "../store/uiStore"
import { useHabits } from "../hooks/useHabits"
import { useProfile } from "../hooks/useProfile"
import { currentStreak } from "../lib/habits"
import { consistencyHeatmap } from "../lib/insights"
import { addDays, formatHuman, fromDateKey, toDateKey } from "../lib/date"
import type { Habit } from "../types"

export function Habits() {
  const { selectedDateKey, setSelectedDateKey } = useUIStore()
  const { profile } = useProfile()
  const { habits, logs, loading, addHabit, updateHabit, deleteHabit, setLogValue } = useHabits()
  const [editing, setEditing] = useState<Habit | "new" | null>(null)

  const date = fromDateKey(selectedDateKey)
  const weekStartsOn = profile?.weekStartsOn ?? 1
  const visible = useMemo(() => habits.filter((h) => !h.archived), [habits])
  const consistency = useMemo(() => consistencyHeatmap(visible, logs, 30, selectedDateKey), [visible, logs, selectedDateKey])

  function valueFor(habit: Habit) {
    return logs[habit.id]?.[selectedDateKey] ?? 0
  }

  function stepHabit(habit: Habit) {
    const value = valueFor(habit)
    const next = value >= habit.target ? 0 : value + 1
    setLogValue(habit.id, selectedDateKey, next)
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <DateNav
        label={formatHuman(date, "EEEE, d 'de' MMMM")}
        onPrev={() => setSelectedDateKey(toDateKey(addDays(date, -1)))}
        onNext={() => setSelectedDateKey(toDateKey(addDays(date, 1)))}
        onToday={() => setSelectedDateKey(toDateKey(new Date()))}
      />

      <div className="px-4 sm:px-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Hábitos</h2>
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditing("new")}>
            <Plus size={14} />
            Nuevo
          </Button>
        </div>

        {visible.length > 0 && (
          <Card variant="default" className="mb-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Constancia (30 días)</p>
            <HeatmapStrip
              color="var(--color-mod-habits)"
              cells={consistency.map((c) => ({
                key: c.key,
                level: c.level,
                title: `${c.key}: ${Math.round(c.level * 100)}% cumplido`,
              }))}
              className="flex-wrap"
            />
          </Card>
        )}

        {!loading && visible.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="Sin hábitos todavía"
            description="Crea el primero para empezar a construir una racha."
          />
        ) : (
          <Card variant="default" className="divide-y divide-border p-0">
            {visible.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                value={valueFor(habit)}
                streak={currentStreak(habit, logs[habit.id] ?? {}, weekStartsOn, selectedDateKey)}
                onStep={() => stepHabit(habit)}
                onClick={() => setEditing(habit)}
              />
            ))}
          </Card>
        )}
      </div>

      <HabitForm
        key={editing === "new" ? `new-${selectedDateKey}` : (editing?.id ?? "closed")}
        open={editing !== null}
        onClose={() => setEditing(null)}
        initial={editing && editing !== "new" ? editing : undefined}
        onSave={(h) => (editing !== "new" && editing ? updateHabit(editing.id, h) : addHabit(h))}
        onDelete={
          editing && editing !== "new"
            ? () => {
                deleteHabit(editing.id)
                setEditing(null)
              }
            : undefined
        }
      />
    </div>
  )
}
