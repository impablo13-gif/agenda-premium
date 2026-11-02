import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { GOAL_SCALE_LABEL } from "../../lib/goals"
import { useHabits } from "../../hooks/useHabits"
import type { NewGoal } from "../../hooks/useGoals"
import type { Goal, GoalProgressType, GoalScale } from "../../types"

interface GoalFormProps {
  open: boolean
  onClose: () => void
  onSave: (goal: NewGoal) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: Goal
}

export function GoalForm({ open, onClose, onSave, onDelete, initial }: GoalFormProps) {
  const { habits } = useHabits()
  const [title, setTitle] = useState(initial?.title ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [area, setArea] = useState(initial?.area ?? "")
  const [scale, setScale] = useState<GoalScale>(initial?.scale ?? "quarter")
  const [targetDate, setTargetDate] = useState(initial?.targetDate ?? "")
  const [progressType, setProgressType] = useState<GoalProgressType>(initial?.progressType ?? "manual")
  const [manualProgress, setManualProgress] = useState(initial?.manualProgress ?? 0)
  const [linkedHabitId, setLinkedHabitId] = useState(initial?.linkedHabitId ?? habits[0]?.id ?? "")

  const canSave = title.trim().length > 0 && (progressType !== "linkedHabit" || !!linkedHabitId)

  async function handleSave() {
    if (!canSave) return
    await onSave({
      title: title.trim(),
      description: description.trim(),
      area: area.trim(),
      scale,
      targetDate: targetDate || null,
      progressType,
      manualProgress: progressType === "manual" ? Math.max(0, Math.min(100, manualProgress)) : 0,
      linkedHabitId: progressType === "linkedHabit" ? linkedHabitId : null,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar objetivo" : "Nuevo objetivo"}
      footer={
        <>
          {initial && onDelete && (
            <Button variant="danger" onClick={onDelete} className="mr-auto">
              Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={!canSave}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="goal-title">Título</Label>
          <Input
            id="goal-title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="p. ej. Terminar el temario de la oposición"
          />
        </div>

        <div>
          <Label htmlFor="goal-description">Descripción (opcional)</Label>
          <Textarea id="goal-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="goal-area">Área (opcional)</Label>
            <Input id="goal-area" value={area} onChange={(e) => setArea(e.target.value)} placeholder="p. ej. Oposición" />
          </div>
          <div>
            <Label htmlFor="goal-date">Fecha objetivo (opcional)</Label>
            <Input id="goal-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>
        </div>

        <div>
          <Label>Alcance</Label>
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.entries(GOAL_SCALE_LABEL) as [GoalScale, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setScale(value)}
                className={
                  "rounded-lg px-2 py-2 text-xs font-medium transition-colors " +
                  (scale === value ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Progreso</Label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setProgressType("manual")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
                (progressType === "manual" ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
              }
            >
              Manual
            </button>
            <button
              type="button"
              disabled={habits.length === 0}
              onClick={() => setProgressType("linkedHabit")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 " +
                (progressType === "linkedHabit" ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
              }
            >
              Vinculado a hábito
            </button>
          </div>
        </div>

        {progressType === "manual" ? (
          <div>
            <Label htmlFor="goal-progress">Progreso actual (%)</Label>
            <Input
              id="goal-progress"
              type="number"
              min={0}
              max={100}
              value={manualProgress}
              onChange={(e) => setManualProgress(Number(e.target.value))}
            />
          </div>
        ) : (
          <div>
            <Label htmlFor="goal-habit">Hábito</Label>
            <Select id="goal-habit" value={linkedHabitId} onChange={(e) => setLinkedHabitId(e.target.value)}>
              {habits.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-xs text-text-muted">
              El progreso se calcula solo, a partir del cumplimiento de ese hábito en los últimos 30 días.
            </p>
          </div>
        )}
      </div>
    </Modal>
  )
}
