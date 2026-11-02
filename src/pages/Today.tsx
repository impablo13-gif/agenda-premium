import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, CalendarPlus } from "lucide-react"
import { DateNav } from "../components/layout/DateNav"
import { QuickAddTask } from "../components/tasks/QuickAddTask"
import { TaskItem } from "../components/tasks/TaskItem"
import { TaskForm } from "../components/tasks/TaskForm"
import { EventItem } from "../components/events/EventItem"
import { EventForm } from "../components/events/EventForm"
import { HabitCard } from "../components/habits/HabitCard"
import { GoalCard } from "../components/goals/GoalCard"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Textarea } from "../components/ui/Input"
import { useUIStore } from "../store/uiStore"
import { useTasks } from "../hooks/useTasks"
import { useEvents } from "../hooks/useEvents"
import { useProfile } from "../hooks/useProfile"
import { useDailyNote } from "../hooks/useDailyNote"
import { useHabits } from "../hooks/useHabits"
import { useGoals } from "../hooks/useGoals"
import { tasksForDate, eventsForDate } from "../lib/agenda"
import { currentStreak } from "../lib/habits"
import { sortGoals } from "../lib/goals"
import { addDays, formatHuman, fromDateKey, toDateKey } from "../lib/date"
import type { Task, CalendarEvent } from "../types"

export function Today() {
  const navigate = useNavigate()
  const { selectedDateKey, setSelectedDateKey } = useUIStore()
  const { profile } = useProfile()
  const { tasks, addTask, updateTask, deleteTask, toggleTaskDone } = useTasks()
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()
  const { text: note, saveNote } = useDailyNote(selectedDateKey)
  const { habits, logs, setLogValue } = useHabits()
  const { goals, setGoalStatus } = useGoals()

  const [noteDraft, setNoteDraft] = useState(note)
  const noteTimer = useRef<number | undefined>(undefined)
  useEffect(() => setNoteDraft(note), [note])

  const [editingTask, setEditingTask] = useState<Task | "new" | null>(null)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | "new" | null>(null)

  const date = fromDateKey(selectedDateKey)
  const dayTasks = useMemo(() => tasksForDate(tasks, selectedDateKey), [tasks, selectedDateKey])
  const dayEvents = useMemo(() => eventsForDate(events, selectedDateKey), [events, selectedDateKey])

  const isDoneForDate = (t: Task) => (t.recurrence ? t.completedDates.includes(selectedDateKey) : t.done)
  const doneCount = dayTasks.filter(isDoneForDate).length
  const priorities = dayTasks.filter((t) => !isDoneForDate(t) && (t.priority === "high" || t.priority === "medium"))

  function handleNoteChange(value: string) {
    setNoteDraft(value)
    window.clearTimeout(noteTimer.current)
    noteTimer.current = window.setTimeout(() => saveNote(value), 600)
  }

  const greeting = (() => {
    const hour = new Date().getHours()
    if (hour < 12) return "Buenos días"
    if (hour < 20) return "Buenas tardes"
    return "Buenas noches"
  })()

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <DateNav
        label={formatHuman(date, "EEEE, d 'de' MMMM")}
        onPrev={() => setSelectedDateKey(toDateKey(addDays(date, -1)))}
        onNext={() => setSelectedDateKey(toDateKey(addDays(date, 1)))}
        onToday={() => setSelectedDateKey(toDateKey(new Date()))}
      />

      <div className="px-4 sm:px-6">
        <p className="mb-5 font-display text-lg text-text-muted">
          {greeting}
          {profile?.displayName ? `, ${profile.displayName}` : ""}.{" "}
          {dayTasks.length === 0 && dayEvents.length === 0
            ? "Tu día está libre."
            : `${doneCount}/${dayTasks.length} tareas completadas.`}
        </p>

        {priorities.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Prioridades</h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {priorities.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  dateKey={selectedDateKey}
                  onToggle={() => toggleTaskDone(task, selectedDateKey)}
                  onClick={() => setEditingTask(task)}
                />
              ))}
            </div>
          </section>
        )}

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Agenda</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingEvent("new")}>
              <CalendarPlus size={14} />
              Evento
            </Button>
          </div>
          {dayEvents.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
              Sin eventos programados.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {dayEvents.map((occ) => (
                <EventItem
                  key={occ.event.id}
                  event={{ ...occ.event, start: occ.start, end: occ.end }}
                  timeFormat={profile?.timeFormat ?? "24h"}
                  onClick={() => setEditingEvent(occ.event)}
                />
              ))}
            </div>
          )}
        </section>

        {habits.filter((h) => !h.archived).length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Hábitos</h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {habits
                .filter((h) => !h.archived)
                .map((habit) => {
                  const value = logs[habit.id]?.[selectedDateKey] ?? 0
                  return (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      value={value}
                      streak={currentStreak(habit, logs[habit.id] ?? {}, profile?.weekStartsOn ?? 1, selectedDateKey)}
                      onStep={() =>
                        setLogValue(habit.id, selectedDateKey, value >= habit.target ? 0 : value + 1)
                      }
                      onClick={() => navigate("/habitos")}
                    />
                  )
                })}
            </div>
          </section>
        )}

        {sortGoals(goals).filter((g) => g.status === "active").length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Objetivos</h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {sortGoals(goals)
                .filter((g) => g.status === "active")
                .slice(0, 3)
                .map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    linkedHabit={habits.find((h) => h.id === goal.linkedHabitId)}
                    habitLogs={logs[goal.linkedHabitId ?? ""] ?? {}}
                    onClick={() => navigate("/objetivos")}
                    onToggleDone={() => setGoalStatus(goal.id, "done")}
                  />
                ))}
            </div>
          </section>
        )}

        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Tareas</h2>
          <div className="mb-2">
            <QuickAddTask defaultDate={selectedDateKey} />
          </div>
          {dayTasks.length === 0 ? (
            <EmptyState icon={Plus} title="Nada pendiente para hoy" description="Añade una tarea arriba o disfruta del espacio libre." />
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {dayTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  dateKey={selectedDateKey}
                  onToggle={() => toggleTaskDone(task, selectedDateKey)}
                  onClick={() => setEditingTask(task)}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Notas del día</h2>
          <Textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder="Cualquier cosa que quieras recordar sobre hoy..."
          />
        </section>
      </div>

      <TaskForm
        key={editingTask === "new" ? `new-${selectedDateKey}` : (editingTask?.id ?? "closed")}
        open={editingTask !== null}
        onClose={() => setEditingTask(null)}
        initial={editingTask && editingTask !== "new" ? editingTask : undefined}
        defaultDate={selectedDateKey}
        onSave={(t) => (editingTask !== "new" && editingTask ? updateTask(editingTask.id, t) : addTask(t))}
        onDelete={
          editingTask && editingTask !== "new"
            ? () => {
                deleteTask(editingTask.id)
                setEditingTask(null)
              }
            : undefined
        }
      />

      <EventForm
        key={editingEvent === "new" ? `new-${selectedDateKey}` : (editingEvent?.id ?? "closed")}
        open={editingEvent !== null}
        onClose={() => setEditingEvent(null)}
        initial={editingEvent && editingEvent !== "new" ? editingEvent : undefined}
        defaultDate={selectedDateKey}
        onSave={(e) => (editingEvent !== "new" && editingEvent ? updateEvent(editingEvent.id, e) : addEvent(e))}
        onDelete={
          editingEvent && editingEvent !== "new"
            ? () => {
                deleteEvent(editingEvent.id)
                setEditingEvent(null)
              }
            : undefined
        }
      />
    </div>
  )
}
