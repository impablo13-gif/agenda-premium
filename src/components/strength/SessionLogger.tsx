import { useEffect, useState } from "react"
import clsx from "clsx"
import { Plus, Timer, Trash2 } from "lucide-react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label } from "../ui/Input"
import { findCatalogExercise } from "../../lib/exerciseCatalog"
import { computeVolume, countSets, lastSetsForExercise } from "../../lib/strength"
import { fireNotification } from "../../lib/notifications"
import { EXERCISE_DATALIST_ID } from "./ExerciseNameDatalist"
import type { NewWorkout } from "../../hooks/useStrength"
import type { LoggedSet, RoutineDay, Workout, WorkoutExerciseLog } from "../../types"

const DEFAULT_REST_SECONDS = 90

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

interface DraftExercise extends WorkoutExerciseLog {
  id: string
}

interface SessionLoggerProps {
  open: boolean
  onClose: () => void
  onFinish: (workout: NewWorkout) => void | Promise<void>
  dateKey: string
  plannedDay: RoutineDay | null
  dayId: string | null
  workouts: Workout[]
}

function emptySet(): LoggedSet {
  return { reps: null, weight: null, rpe: null }
}

export function SessionLogger({ open, onClose, onFinish, dateKey, plannedDay, dayId, workouts }: SessionLoggerProps) {
  const [exercises, setExercises] = useState<DraftExercise[]>(() =>
    (plannedDay?.exercises ?? []).map((e) => ({
      id: e.id,
      exerciseName: e.name,
      pattern: e.pattern,
      sets: [],
    })),
  )
  const [newExerciseName, setNewExerciseName] = useState("")
  const [sessionRpe, setSessionRpe] = useState<number | "">("")
  const [restEndAt, setRestEndAt] = useState<number | null>(null)
  const [restRemaining, setRestRemaining] = useState(0)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMin, setElapsedMin] = useState(0)

  useEffect(() => {
    const tick = () => setElapsedMin(Math.floor((Date.now() - startedAt) / 60000))
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [startedAt])

  useEffect(() => {
    if (restEndAt === null) return
    const tick = () => {
      const left = Math.round((restEndAt - Date.now()) / 1000)
      setRestRemaining(Math.max(0, left))
      if (left <= 0) {
        fireNotification("Descanso terminado", "A por la siguiente serie.")
        setRestEndAt(null)
      }
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [restEndAt])

  function startRest(seconds: number = DEFAULT_REST_SECONDS) {
    setRestEndAt(Date.now() + seconds * 1000)
  }
  function adjustRest(deltaSeconds: number) {
    setRestEndAt((prev) => (prev === null ? null : Math.max(Date.now(), prev + deltaSeconds * 1000)))
  }

  function addSet(exId: string) {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex
        const last = ex.sets[ex.sets.length - 1] ?? lastSetsForExercise(workouts, ex.exerciseName)?.[0] ?? emptySet()
        return { ...ex, sets: [...ex.sets, { ...last }] }
      }),
    )
  }
  function updateSet(exId: string, setIndex: number, patch: Partial<LoggedSet>) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exId ? ex : { ...ex, sets: ex.sets.map((s, i) => (i === setIndex ? { ...s, ...patch } : s)) },
      ),
    )
  }
  function removeSet(exId: string, setIndex: number) {
    setExercises((prev) =>
      prev.map((ex) => (ex.id !== exId ? ex : { ...ex, sets: ex.sets.filter((_, i) => i !== setIndex) })),
    )
  }
  function removeExercise(exId: string) {
    setExercises((prev) => prev.filter((ex) => ex.id !== exId))
  }
  function addExercise() {
    const name = newExerciseName.trim()
    if (!name) return
    const catalogMatch = findCatalogExercise(name)
    setExercises((prev) => [
      ...prev,
      { id: crypto.randomUUID(), exerciseName: name, pattern: catalogMatch?.pattern ?? "aislamiento", sets: [] },
    ])
    setNewExerciseName("")
  }

  async function handleFinish() {
    const logged = exercises.filter((ex) => ex.sets.length > 0)
    await onFinish({
      date: dateKey,
      dayId,
      dayName: plannedDay?.name ?? "Entreno libre",
      focus: plannedDay?.focus ?? "",
      manual: !plannedDay,
      durationMin: Math.max(1, Math.round((Date.now() - startedAt) / 60000)),
      volume: computeVolume(logged),
      setCount: countSets(logged),
      sessionRpe: sessionRpe === "" ? null : sessionRpe,
      exercises: logged,
    })
    onClose()
  }

  const canFinish = exercises.some((ex) => ex.sets.length > 0)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={plannedDay ? plannedDay.name : "Entreno libre"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleFinish} disabled={!canFinish}>
            Finalizar entreno
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="-mt-1 text-xs text-text-muted">
          {elapsedMin === 0 ? "Acabas de empezar" : `Llevas ${elapsedMin} min entrenando`}
        </p>

        {restEndAt !== null && (
          <div
            className={clsx(
              "sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-accent bg-accent-soft px-4 py-3",
              restRemaining === 0 && "animate-pulse",
            )}
          >
            <div className="flex items-center gap-2">
              <Timer size={18} className="text-accent" />
              <span className="font-numeric text-2xl font-medium tabular-nums text-accent">
                {formatClock(restRemaining)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => adjustRest(-15)}>
                −15s
              </Button>
              <Button variant="ghost" size="sm" onClick={() => adjustRest(15)}>
                +15s
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setRestEndAt(null)}>
                Saltar
              </Button>
            </div>
          </div>
        )}

        {exercises.map((ex) => (
          <div key={ex.id} className="rounded-lg border border-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-text">{ex.exerciseName}</p>
              <button
                type="button"
                onClick={() => removeExercise(ex.id)}
                className="text-text-muted hover:text-danger"
                aria-label={`Quitar ${ex.exerciseName}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
            {ex.sets.length > 0 && (
              <div className="mb-2 flex flex-col gap-1.5">
                {ex.sets.map((set, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-5 shrink-0 text-xs text-text-muted">{i + 1}</span>
                    <Input
                      type="number"
                      step="0.5"
                      min={0}
                      placeholder="kg"
                      value={set.weight ?? ""}
                      onChange={(e) => updateSet(ex.id, i, { weight: e.target.value ? Number(e.target.value) : null })}
                      className="h-8 w-20 px-2 text-sm"
                    />
                    <Input
                      type="number"
                      min={0}
                      placeholder="reps"
                      value={set.reps ?? ""}
                      onChange={(e) => updateSet(ex.id, i, { reps: e.target.value ? Number(e.target.value) : null })}
                      className="h-8 w-16 px-2 text-sm"
                    />
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      placeholder="RPE"
                      value={set.rpe ?? ""}
                      onChange={(e) => updateSet(ex.id, i, { rpe: e.target.value ? Number(e.target.value) : null })}
                      className="h-8 w-16 px-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeSet(ex.id, i)}
                      className="text-text-muted hover:text-danger"
                      aria-label="Eliminar serie"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => addSet(ex.id)}>
                <Plus size={14} />
                Serie
              </Button>
              {ex.sets.length > 0 && (
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => startRest()}>
                  <Timer size={14} />
                  Descanso
                </Button>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2">
          <Input
            list={EXERCISE_DATALIST_ID}
            value={newExerciseName}
            onChange={(e) => setNewExerciseName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                addExercise()
              }
            }}
            placeholder="Añadir ejercicio"
          />
          <Button variant="secondary" onClick={addExercise} aria-label="Añadir ejercicio">
            <Plus size={16} />
          </Button>
        </div>

        <div>
          <Label htmlFor="session-rpe">RPE de la sesión (opcional)</Label>
          <Input
            id="session-rpe"
            type="number"
            min={1}
            max={10}
            value={sessionRpe}
            onChange={(e) => setSessionRpe(e.target.value ? Number(e.target.value) : "")}
            className="w-24"
          />
        </div>
      </div>
    </Modal>
  )
}
