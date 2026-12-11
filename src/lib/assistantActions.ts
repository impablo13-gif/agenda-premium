import { addMinutes, format, isValid, parseISO } from "date-fns"
import type { NewEvent } from "../hooks/useEvents"
import type { NewTask } from "../hooks/useTasks"
import type { Habit, Task } from "../types"
import { tasksForDate } from "./agenda"
import type { ToolCall } from "./gemini"
import { isCompletedOn } from "./habits"

export interface Action {
  label: string
  run: () => Promise<void>
}

interface Deps {
  tasks: Task[]
  habits: Habit[]
  habitLogs: Record<string, Record<string, number>>
  today: string
  addTask: (t: NewTask) => Promise<void>
  addEvent: (e: NewEvent) => Promise<void>
  toggleTaskDone: (t: Task, dateKey?: string) => Promise<void>
  setLogValue: (habitId: string, dateKey: string, value: number) => Promise<void>
}

const str = { type: "string" }
const tool = (name: string, description: string, properties: object, required: string[]) => ({
  name,
  description,
  parameters: { type: "object", properties, required },
})
const date = { ...str, description: "yyyy-MM-dd" }
const time = { ...str, description: "HH:mm, 24 horas" }

export const ACTION_TOOLS = [
  tool("crear_tarea", "Crea una tarea", { titulo: str, fecha: date, hora: { ...time, description: "HH:mm del recordatorio" } }, ["titulo"]),
  tool(
    "crear_evento",
    "Crea un evento en el calendario. Sin hora es de todo el día",
    { titulo: str, fecha: date, hora: time, duracion_min: { type: "integer" } },
    ["titulo", "fecha"],
  ),
  tool("completar_tarea", "Marca como hecha una tarea existente", { titulo: str }, ["titulo"]),
  tool("marcar_habito", "Marca como hecho hoy un hábito existente", { nombre: str }, ["nombre"]),
]

/** Model output is untrusted: anything missing, malformed or ambiguous returns null. */
export function planAction({ name, args }: ToolCall, d: Deps): Action | null {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "")
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.toLowerCase()
  const title = text(args.titulo)
  const day = text(args.fecha)
  const hour = text(args.hora)
  const validDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && isValid(parseISO(day))
  const validHour = /^([01]\d|2[0-3]):[0-5]\d$/.test(hour)
  if ((day && !validDay) || (hour && !validHour)) return null

  if (name === "crear_tarea" && title) {
    const remind = day && hour ? hour : null
    return {
      label: `Crear tarea «${title}»${day ? ` para el ${day}` : ""}${remind ? ` con aviso a las ${remind}` : ""}`,
      run: () =>
        d.addTask({
          title,
          notes: "",
          done: false,
          dueDate: day || null,
          reminderTime: remind,
          reminderAt: remind ? new Date(`${day}T${remind}`).toISOString() : null,
          priority: "none",
          categoryId: null,
          subtasks: [],
          recurrence: null,
        }),
    }
  }

  if (name === "crear_evento" && title && day) {
    const start = parseISO(`${day}T${hour || "00:00"}`)
    const minutes = Number(args.duracion_min) > 0 ? Number(args.duracion_min) : 60
    const end = hour ? addMinutes(start, minutes) : parseISO(`${day}T23:59`)
    return {
      label: `Crear evento «${title}» el ${day} ${hour ? `de ${hour} a ${format(end, "HH:mm")}` : "(todo el día)"}`,
      run: () =>
        d.addEvent({
          title,
          notes: "",
          start: start.toISOString(),
          end: end.toISOString(),
          allDay: !hour,
          categoryId: null,
          recurrence: null,
        }),
    }
  }

  if (name === "completar_tarea" && title) {
    const todays = tasksForDate(d.tasks, d.today)
    const matches = d.tasks.filter(
      (t) =>
        same(t.title, title) &&
        (t.recurrence ? todays.includes(t) && !t.completedDates.includes(d.today) : !t.done),
    )
    if (matches.length !== 1) return null
    const task = matches[0]
    return {
      label: `Marcar como hecha «${task.title}»`,
      run: () => d.toggleTaskDone(task, task.recurrence ? d.today : undefined),
    }
  }

  if (name === "marcar_habito") {
    const habit = d.habits.find((h) => !h.archived && same(h.name, text(args.nombre)))
    if (!habit || isCompletedOn(habit, d.habitLogs[habit.id]?.[d.today] ?? 0)) return null
    return {
      label: `Marcar hábito «${habit.name}» como hecho hoy`,
      run: () => d.setLogValue(habit.id, d.today, habit.type === "check" ? 1 : habit.target),
    }
  }

  return null
}
