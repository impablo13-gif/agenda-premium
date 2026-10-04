import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { Checkbox } from "../ui/Checkbox"
import { useCategories } from "../../hooks/useCategories"
import { todayKey } from "../../lib/date"
import type { NewTask } from "../../hooks/useTasks"
import type { Priority, Recurrence, RecurrenceFreq, Subtask, Task } from "../../types"

interface TaskFormProps {
  open: boolean
  onClose: () => void
  onSave: (task: NewTask) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: Task
  defaultDate?: string | null
}

const WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"]

export function TaskForm({ open, onClose, onSave, onDelete, initial, defaultDate }: TaskFormProps) {
  const { categories } = useCategories()
  const [title, setTitle] = useState(initial?.title ?? "")
  const [notes, setNotes] = useState(initial?.notes ?? "")
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? defaultDate ?? "")
  const [reminderTime, setReminderTime] = useState(initial?.reminderTime ?? "")
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "none")
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "")
  const [subtasks, setSubtasks] = useState<Subtask[]>(initial?.subtasks ?? [])
  const [subtaskDraft, setSubtaskDraft] = useState("")
  const [repeats, setRepeats] = useState(!!initial?.recurrence)
  const [freq, setFreq] = useState<RecurrenceFreq>(initial?.recurrence?.freq ?? "weekly")
  const [interval, setInterval_] = useState(initial?.recurrence?.interval ?? 1)
  const [byDay, setByDay] = useState<number[]>(initial?.recurrence?.byDay ?? [])

  function reset() {
    setTitle("")
    setNotes("")
    setDueDate(defaultDate ?? "")
    setReminderTime("")
    setPriority("none")
    setCategoryId("")
    setSubtasks([])
    setSubtaskDraft("")
    setRepeats(false)
    setFreq("weekly")
    setInterval_(1)
    setByDay([])
  }

  async function handleSave() {
    if (!title.trim()) return
    const recurrence: Recurrence | null = repeats
      ? {
          freq,
          interval: Math.max(1, interval),
          byDay: freq === "weekly" ? byDay : undefined,
          startDate: dueDate || todayKey(),
          until: null,
        }
      : null

    const hasReminder = Boolean(dueDate && reminderTime)
    // Computed in the browser, which knows the local timezone — the
    // Cloudflare Worker that sends the push runs in UTC and must compare
    // against a real instant, not a bare "HH:mm" string.
    const reminderAt = hasReminder ? new Date(`${dueDate}T${reminderTime}:00`).toISOString() : null

    await onSave({
      title: title.trim(),
      notes: notes.trim(),
      done: initial?.done ?? false,
      dueDate: dueDate || null,
      reminderTime: hasReminder ? reminderTime : null,
      reminderAt,
      priority,
      categoryId: categoryId || null,
      subtasks,
      recurrence,
    })
    if (!initial) reset()
    onClose()
  }

  function addSubtask() {
    if (!subtaskDraft.trim()) return
    setSubtasks((prev) => [...prev, { id: crypto.randomUUID(), title: subtaskDraft.trim(), done: false }])
    setSubtaskDraft("")
  }

  function toggleDay(day: number) {
    setByDay((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()))
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar tarea" : "Nueva tarea"}
      footer={
        <>
          {initial && onDelete && (
            <Button variant="danger" size="md" onClick={onDelete} className="mr-auto">
              Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={!title.trim()}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="task-title">Título</Label>
          <Input
            id="task-title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="¿Qué hay que hacer?"
          />
        </div>

        <div>
          <Label htmlFor="task-notes">Notas</Label>
          <Textarea
            id="task-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalles opcionales"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="task-date">Fecha</Label>
            <Input id="task-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="task-priority">Prioridad</Label>
            <Select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="none">Ninguna</option>
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </Select>
          </div>
        </div>

        {dueDate && (
          <div>
            <Label htmlFor="task-reminder">Avisarme a las (notificación)</Label>
            <Input
              id="task-reminder"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />
            {repeats && reminderTime && (
              <p className="mt-1 text-xs text-text-muted">
                Los avisos push aún no cubren tareas repetidas — esta solo te avisará en el navegador mientras esté
                abierto, no por push.
              </p>
            )}
          </div>
        )}

        <div>
          <Label htmlFor="task-category">Categoría</Label>
          <Select id="task-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Sin categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label>Subtareas</Label>
          <div className="flex flex-col gap-1.5">
            {subtasks.map((s) => (
              <div key={s.id} className="flex items-center gap-2">
                <Checkbox
                  size="sm"
                  checked={s.done}
                  onChange={() =>
                    setSubtasks((prev) => prev.map((st) => (st.id === s.id ? { ...st, done: !st.done } : st)))
                  }
                />
                <span className="flex-1 text-sm text-text">{s.title}</span>
                <button
                  type="button"
                  onClick={() => setSubtasks((prev) => prev.filter((st) => st.id !== s.id))}
                  className="text-text-muted hover:text-danger"
                  aria-label="Eliminar subtarea"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                value={subtaskDraft}
                onChange={(e) => setSubtaskDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addSubtask()
                  }
                }}
                placeholder="Añadir subtarea"
              />
              <Button variant="secondary" size="md" onClick={addSubtask} aria-label="Añadir subtarea">
                <Plus size={16} />
              </Button>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border p-3">
          <label className="flex items-center gap-2 text-sm font-medium text-text">
            <Checkbox size="sm" checked={repeats} onChange={() => setRepeats((v) => !v)} />
            Repetir
          </label>
          {repeats && (
            <div className="mt-3 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Select value={freq} onChange={(e) => setFreq(e.target.value as RecurrenceFreq)}>
                  <option value="daily">Cada día</option>
                  <option value="weekly">Cada semana</option>
                  <option value="monthly">Cada mes</option>
                </Select>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-text-muted">cada</span>
                  <Input
                    type="number"
                    min={1}
                    value={interval}
                    onChange={(e) => setInterval_(Number(e.target.value) || 1)}
                    className="w-16"
                  />
                </div>
              </div>
              {freq === "weekly" && (
                <div className="flex gap-1.5">
                  {WEEKDAYS.map((label, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={
                        "h-8 w-8 rounded-full text-xs font-medium transition-colors " +
                        (byDay.includes(idx)
                          ? "bg-accent text-white"
                          : "bg-surface-hover text-text-muted hover:text-text")
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
