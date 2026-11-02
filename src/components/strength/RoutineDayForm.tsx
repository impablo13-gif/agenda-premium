import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { findCatalogExercise } from "../../lib/exerciseCatalog"
import { makeRoutineExercise } from "../../lib/strength"
import { EXERCISE_DATALIST_ID } from "./ExerciseNameDatalist"
import type { RoutineDay, RoutineExercise } from "../../types"

interface RoutineDayFormProps {
  open: boolean
  onClose: () => void
  onSave: (day: RoutineDay) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: RoutineDay
}

export function RoutineDayForm({ open, onClose, onSave, onDelete, initial }: RoutineDayFormProps) {
  const [name, setName] = useState(initial?.name ?? "Día")
  const [focus, setFocus] = useState(initial?.focus ?? "")
  const [warmup, setWarmup] = useState(initial?.warmup ?? "")
  const [coolDown, setCoolDown] = useState(initial?.coolDown ?? "")
  const [exercises, setExercises] = useState<RoutineExercise[]>(initial?.exercises ?? [])

  function addExercise() {
    setExercises((prev) => [...prev, makeRoutineExercise({ name: "" })])
  }
  function updateExercise(id: string, patch: Partial<RoutineExercise>) {
    setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }
  function removeExercise(id: string) {
    setExercises((prev) => prev.filter((e) => e.id !== id))
  }

  const canSave = name.trim().length > 0 && exercises.every((e) => e.name.trim().length > 0)

  async function handleSave() {
    if (!canSave) return
    const resolved = exercises.map((e) =>
      makeRoutineExercise({ ...e, pattern: findCatalogExercise(e.name)?.pattern ?? e.pattern }),
    )
    await onSave({
      id: initial?.id ?? crypto.randomUUID(),
      name: name.trim(),
      focus: focus.trim(),
      warmup: warmup.trim(),
      coolDown: coolDown.trim(),
      exercises: resolved,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar día" : "Nuevo día de rutina"}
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
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="day-name">Nombre</Label>
            <Input id="day-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="day-focus">Foco (opcional)</Label>
            <Input
              id="day-focus"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="p. ej. Tren superior"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="day-warmup">Calentamiento (opcional)</Label>
            <Textarea id="day-warmup" rows={2} value={warmup} onChange={(e) => setWarmup(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="day-cooldown">Vuelta a la calma (opcional)</Label>
            <Textarea id="day-cooldown" rows={2} value={coolDown} onChange={(e) => setCoolDown(e.target.value)} />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label>Ejercicios</Label>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={addExercise}>
              <Plus size={14} />
              Añadir
            </Button>
          </div>
          <div className="flex flex-col gap-3">
            {exercises.map((ex) => (
              <div key={ex.id} className="rounded-lg border border-border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <Input
                    list={EXERCISE_DATALIST_ID}
                    value={ex.name}
                    onChange={(e) => updateExercise(ex.id, { name: e.target.value })}
                    placeholder="Nombre del ejercicio"
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeExercise(ex.id)}
                    className="shrink-0 text-text-muted hover:text-danger"
                    aria-label="Eliminar ejercicio"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <Label htmlFor={`sets-${ex.id}`}>Series</Label>
                    <Input
                      id={`sets-${ex.id}`}
                      type="number"
                      min={1}
                      value={ex.sets}
                      onChange={(e) => updateExercise(ex.id, { sets: Math.max(1, Number(e.target.value) || 1) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`reps-${ex.id}`}>Reps</Label>
                    <Input
                      id={`reps-${ex.id}`}
                      value={ex.targetReps}
                      onChange={(e) => updateExercise(ex.id, { targetReps: e.target.value })}
                      placeholder="8-12"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`rpe-${ex.id}`}>RPE</Label>
                    <Input
                      id={`rpe-${ex.id}`}
                      type="number"
                      min={1}
                      max={10}
                      value={ex.targetRpe ?? ""}
                      onChange={(e) => updateExercise(ex.id, { targetRpe: e.target.value ? Number(e.target.value) : null })}
                      placeholder="—"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`rest-${ex.id}`}>Descanso (s)</Label>
                    <Input
                      id={`rest-${ex.id}`}
                      type="number"
                      min={0}
                      step={15}
                      value={ex.restSeconds}
                      onChange={(e) => updateExercise(ex.id, { restSeconds: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </div>
                </div>
              </div>
            ))}
            {exercises.length === 0 && (
              <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-text-muted">
                Añade al menos un ejercicio.
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
