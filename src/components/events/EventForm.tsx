import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { Checkbox } from "../ui/Checkbox"
import { useCategories } from "../../hooks/useCategories"
import { todayKey } from "../../lib/date"
import { format, parseISO } from "date-fns"
import type { NewEvent } from "../../hooks/useEvents"
import type { CalendarEvent, Recurrence, RecurrenceFreq } from "../../types"

interface EventFormProps {
  open: boolean
  onClose: () => void
  onSave: (event: NewEvent) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: CalendarEvent
  defaultDate?: string | null
  defaultHour?: number | null
  defaultAllDay?: boolean
}

const WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"]

export function EventForm({ open, onClose, onSave, onDelete, initial, defaultDate, defaultHour, defaultAllDay }: EventFormProps) {
  const { categories } = useCategories()
  const initialDate = initial ? format(parseISO(initial.start), "yyyy-MM-dd") : defaultDate ?? todayKey()
  const defaultStart = defaultHour != null ? `${String(defaultHour).padStart(2, "0")}:00` : "09:00"
  const defaultEnd = defaultHour != null ? `${String(Math.min(defaultHour + 1, 23)).padStart(2, "0")}:00` : "10:00"
  const [title, setTitle] = useState(initial?.title ?? "")
  const [notes, setNotes] = useState(initial?.notes ?? "")
  const [date, setDate] = useState(initialDate)
  const [allDay, setAllDay] = useState(initial?.allDay ?? defaultAllDay ?? false)
  const [startTime, setStartTime] = useState(initial ? format(parseISO(initial.start), "HH:mm") : defaultStart)
  const [endTime, setEndTime] = useState(initial ? format(parseISO(initial.end), "HH:mm") : defaultEnd)
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "")
  const [repeats, setRepeats] = useState(!!initial?.recurrence)
  const [freq, setFreq] = useState<RecurrenceFreq>(initial?.recurrence?.freq ?? "weekly")
  const [interval, setInterval_] = useState(initial?.recurrence?.interval ?? 1)
  const [byDay, setByDay] = useState<number[]>(initial?.recurrence?.byDay ?? [])

  function toggleDay(day: number) {
    setByDay((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()))
  }

  async function handleSave() {
    if (!title.trim() || !date) return
    const start = allDay ? `${date}T00:00:00` : `${date}T${startTime}:00`
    const end = allDay ? `${date}T23:59:59` : `${date}T${endTime}:00`

    const recurrence: Recurrence | null = repeats
      ? {
          freq,
          interval: Math.max(1, interval),
          byDay: freq === "weekly" ? byDay : undefined,
          startDate: date,
          until: null,
        }
      : null

    await onSave({
      title: title.trim(),
      notes: notes.trim(),
      start: new Date(start).toISOString(),
      end: new Date(end).toISOString(),
      allDay,
      categoryId: categoryId || null,
      recurrence,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar evento" : "Nuevo evento"}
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
          <Button variant="primary" onClick={handleSave} disabled={!title.trim()}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="event-title">Título</Label>
          <Input id="event-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del evento" />
        </div>

        <div>
          <Label htmlFor="event-date">Fecha</Label>
          <Input id="event-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-text">
          <Checkbox size="sm" checked={allDay} onChange={() => setAllDay((v) => !v)} />
          Todo el día
        </label>

        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="event-start">Inicio</Label>
              <Input id="event-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="event-end">Fin</Label>
              <Input id="event-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
        )}

        <div>
          <Label htmlFor="event-category">Categoría</Label>
          <Select id="event-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Sin categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="event-notes">Notas</Label>
          <Textarea id="event-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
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
