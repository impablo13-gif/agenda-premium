import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { HABIT_ICON_NAMES, HabitIcon } from "../../lib/habitIcons"
import { HABIT_SUGGESTIONS } from "../../lib/habitPresets"
import { categorySolidClass } from "../../lib/categoryStyles"
import type { NewHabit } from "../../hooks/useHabits"
import type { CategoryColor, Habit, HabitScheduleMode, HabitType } from "../../types"

interface HabitFormProps {
  open: boolean
  onClose: () => void
  onSave: (habit: NewHabit) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: Habit
}

const COLORS: CategoryColor[] = ["sage", "blue", "mauve", "ochre", "terracotta", "slate"]
const WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"]

export function HabitForm({ open, onClose, onSave, onDelete, initial }: HabitFormProps) {
  const [name, setName] = useState(initial?.name ?? "")
  const [icon, setIcon] = useState(initial?.icon ?? HABIT_ICON_NAMES[0])
  const [color, setColor] = useState<CategoryColor>(initial?.color ?? "blue")
  const [type, setType] = useState<HabitType>(initial?.type ?? "check")
  const [unit, setUnit] = useState(initial?.unit ?? "")
  const [target, setTarget] = useState(initial?.target ?? 1)
  const [mode, setMode] = useState<HabitScheduleMode>(initial?.schedule?.mode ?? "daily")
  const [days, setDays] = useState<number[]>(initial?.schedule?.days ?? [])
  const [timesPerWeek, setTimesPerWeek] = useState(initial?.schedule?.timesPerWeek ?? 3)
  const [note, setNote] = useState(initial?.note ?? "")

  function toggleDay(day: number) {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()))
  }

  function applySuggestion(s: (typeof HABIT_SUGGESTIONS)[number]) {
    setName(s.name)
    setIcon(s.icon)
    setColor(s.color)
    setType(s.type)
    setUnit(s.unit ?? "")
    setTarget(s.target ?? 1)
  }

  const canSave = name.trim().length > 0 && (mode !== "weekdays" || days.length > 0)

  async function handleSave() {
    if (!canSave) return
    await onSave({
      name: name.trim(),
      icon,
      color,
      type,
      unit: type === "amount" ? unit.trim() : "",
      target: type === "amount" ? Math.max(1, target) : 1,
      schedule: { mode, days, timesPerWeek: Math.min(7, Math.max(1, timesPerWeek)) },
      note: note.trim(),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar hábito" : "Nuevo hábito"}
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
        {!initial && (
          <div className="flex flex-wrap gap-1.5">
            {HABIT_SUGGESTIONS.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => applySuggestion(s)}
                className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-text-muted hover:border-accent hover:text-text"
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div>
          <Label htmlFor="habit-name">Nombre</Label>
          <Input
            id="habit-name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="p. ej. Meditar 10 minutos"
            maxLength={40}
          />
        </div>

        <div>
          <Label>Icono</Label>
          <div className="grid grid-cols-8 gap-1.5">
            {HABIT_ICON_NAMES.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setIcon(n)}
                className={
                  "flex h-8 w-8 items-center justify-center rounded-lg transition-colors " +
                  (icon === n ? categorySolidClass[color] : "bg-surface-hover text-text-muted hover:text-text")
                }
              >
                <HabitIcon name={n} size={16} strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Color</Label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => setColor(c)}
                className={
                  "h-7 w-7 rounded-full transition-transform " +
                  categorySolidClass[c] +
                  (color === c ? " scale-110 ring-2 ring-offset-2 ring-offset-surface ring-accent" : "")
                }
              />
            ))}
          </div>
        </div>

        <div>
          <Label>Tipo de seguimiento</Label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setType("check")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
                (type === "check" ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
              }
            >
              Sí / No
            </button>
            <button
              type="button"
              onClick={() => setType("amount")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors " +
                (type === "amount" ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
              }
            >
              Cantidad
            </button>
          </div>
        </div>

        {type === "amount" && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="habit-target">Objetivo diario</Label>
              <Input
                id="habit-target"
                type="number"
                min={1}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value) || 1)}
              />
            </div>
            <div>
              <Label htmlFor="habit-unit">Unidad</Label>
              <Input
                id="habit-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="min, vasos..."
                maxLength={12}
              />
            </div>
          </div>
        )}

        <div>
          <Label>Frecuencia</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["daily", "Todos los días"],
                ["weekdays", "Días concretos"],
                ["timesPerWeek", "X veces/sem."],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={
                  "rounded-lg px-2 py-2 text-xs font-medium transition-colors " +
                  (mode === m ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {mode === "weekdays" && (
          <div className="flex gap-1.5">
            {WEEKDAYS.map((label, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleDay(idx)}
                className={
                  "h-8 w-8 rounded-full text-xs font-medium transition-colors " +
                  (days.includes(idx) ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                }
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {mode === "timesPerWeek" && (
          <div>
            <Label htmlFor="habit-times-week">Veces por semana</Label>
            <Input
              id="habit-times-week"
              type="number"
              min={1}
              max={7}
              value={timesPerWeek}
              onChange={(e) => setTimesPerWeek(Number(e.target.value) || 1)}
              className="w-20"
            />
          </div>
        )}

        <div>
          <Label htmlFor="habit-note">Nota (opcional)</Label>
          <Textarea
            id="habit-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="¿Por qué este hábito te importa?"
            maxLength={160}
          />
        </div>
      </div>
    </Modal>
  )
}
