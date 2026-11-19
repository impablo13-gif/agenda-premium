import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, CalendarPlus, Flame, Target, Dumbbell, Apple, BookOpen, HeartPulse } from "lucide-react"
import { DateNav } from "../components/layout/DateNav"
import { QuickAddTask } from "../components/tasks/QuickAddTask"
import { TaskItem } from "../components/tasks/TaskItem"
import { TaskForm } from "../components/tasks/TaskForm"
import { EventItem } from "../components/events/EventItem"
import { EventForm } from "../components/events/EventForm"
import { HabitCard } from "../components/habits/HabitCard"
import { GoalCard } from "../components/goals/GoalCard"
import { AreaStatusChip } from "../components/home/AreaStatusChip"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { MetricCard } from "../components/ui/MetricCard"
import { SegmentedGauge } from "../components/charts/SegmentedGauge"
import { HeatmapStrip } from "../components/charts/HeatmapStrip"
import { Textarea } from "../components/ui/Input"
import { useUIStore } from "../store/uiStore"
import { useTasks } from "../hooks/useTasks"
import { useEvents } from "../hooks/useEvents"
import { useProfile } from "../hooks/useProfile"
import { useDailyNote } from "../hooks/useDailyNote"
import { useHabits } from "../hooks/useHabits"
import { useGoals } from "../hooks/useGoals"
import { useStrength } from "../hooks/useStrength"
import { useNutrition } from "../hooks/useNutrition"
import { useStudy } from "../hooks/useStudy"
import { useWellness } from "../hooks/useWellness"
import { tasksForDate, eventsForDate } from "../lib/agenda"
import { currentStreak, isCompletedOn } from "../lib/habits"
import { sortGoals } from "../lib/goals"
import { plannedFor } from "../lib/strength"
import { dueBucket } from "../lib/study"
import { entriesForDate, dailyTotals } from "../lib/nutrition"
import { consistencyHeatmap } from "../lib/insights"
import { TEMAS } from "../lib/temarioData"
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
  const { routine, workouts } = useStrength()
  const { entries: nutritionEntries } = useNutrition()
  const { progress: studyProgress } = useStudy()
  const { entries: wellnessEntries } = useWellness()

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

  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits])
  const habitsDoneToday = activeHabits.filter((h) => isCompletedOn(h, logs[h.id]?.[selectedDateKey] ?? 0)).length
  const activeGoals = useMemo(() => sortGoals(goals).filter((g) => g.status === "active"), [goals])

  const plannedSessions = useMemo(() => plannedFor(selectedDateKey, routine, workouts), [selectedDateKey, routine, workouts])
  const strengthStatus = !routine
    ? "Sin rutina"
    : plannedSessions.length === 0
      ? "Día libre"
      : plannedSessions.every((p) => p.done)
        ? "Hecho"
        : `${plannedSessions.filter((p) => p.done).length}/${plannedSessions.length} hecho`

  const nutritionToday = useMemo(() => entriesForDate(nutritionEntries, selectedDateKey), [nutritionEntries, selectedDateKey])
  const nutritionTotals = useMemo(() => dailyTotals(nutritionToday), [nutritionToday])
  const nutritionStatus = nutritionToday.length > 0 ? `${nutritionTotals.kcal} kcal` : "Sin registrar"

  const temasDueToday = useMemo(
    () => TEMAS.filter((t) => dueBucket(studyProgress[t.id], selectedDateKey) === "hoy").length,
    [studyProgress, selectedDateKey],
  )
  const studyStatus = temasDueToday > 0 ? `${temasDueToday} repaso${temasDueToday === 1 ? "" : "s"}` : "Al día"

  const wellnessToday = wellnessEntries.some((e) => e.date === selectedDateKey)
  const wellnessStatus = wellnessToday ? "Registrado" : "Sin registrar"

  const consistency = useMemo(() => consistencyHeatmap(activeHabits, logs, 30, selectedDateKey), [activeHabits, logs, selectedDateKey])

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
    <div className="mx-auto max-w-5xl animate-fade-in pb-12">
      <DateNav
        label={formatHuman(date, "EEEE, d 'de' MMMM")}
        onPrev={() => setSelectedDateKey(toDateKey(addDays(date, -1)))}
        onNext={() => setSelectedDateKey(toDateKey(addDays(date, 1)))}
        onToday={() => setSelectedDateKey(toDateKey(new Date()))}
      />

      <div className="px-4 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-[auto_1fr]">
          <Card variant="hero" className="flex items-center gap-5">
            <SegmentedGauge
              pct={dayTasks.length > 0 ? (doneCount / dayTasks.length) * 100 : 0}
              label={dayTasks.length > 0 ? `${doneCount}/${dayTasks.length}` : "Libre"}
              sublabel={dayTasks.length > 0 ? "tareas hoy" : "sin tareas"}
              size={116}
              segmentCount={16}
            />
            <div>
              <p className="text-sm text-text-muted">
                {greeting}
                {profile?.displayName ? `, ${profile.displayName}` : ""}
              </p>
              <p className="font-display text-xl font-semibold text-text">
                {dayTasks.length === 0 && dayEvents.length === 0 ? "Tu día está libre" : "Así va tu día"}
              </p>
              {dayEvents.length > 0 && (
                <p className="mt-1 text-sm text-text-muted">
                  {dayEvents.length} evento{dayEvents.length === 1 ? "" : "s"} programado{dayEvents.length === 1 ? "" : "s"}
                </p>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="Hábitos" value={`${habitsDoneToday}/${activeHabits.length}`} icon={Flame} module="habits" />
            <MetricCard label="Objetivos" value={String(activeGoals.length)} icon={Target} module="goals" />
          </div>
        </div>

        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Tus áreas hoy</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <AreaStatusChip
              icon={Dumbbell}
              module="strength"
              label="Fuerza"
              status={strengthStatus}
              done={strengthStatus === "Hecho"}
              onClick={() => navigate("/fuerza")}
            />
            <AreaStatusChip
              icon={Apple}
              module="nutrition"
              label="Nutrición"
              status={nutritionStatus}
              done={nutritionToday.length > 0}
              onClick={() => navigate("/nutricion")}
            />
            <AreaStatusChip
              icon={BookOpen}
              module="study"
              label="Estudio"
              status={studyStatus}
              done={temasDueToday === 0}
              onClick={() => navigate("/estudio")}
            />
            <AreaStatusChip
              icon={HeartPulse}
              module="wellness"
              label="Bienestar"
              status={wellnessStatus}
              done={wellnessToday}
              onClick={() => navigate("/bienestar")}
            />
          </div>
        </section>

        {activeHabits.length > 0 && (
          <section className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Constancia (30 días)</h2>
            </div>
            <Card variant="default">
              <HeatmapStrip
                cells={consistency.map((c) => ({
                  key: c.key,
                  level: c.level,
                  title: `${c.key}: ${Math.round(c.level * 100)}% de hábitos cumplidos`,
                }))}
                className="flex-wrap"
              />
            </Card>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="flex flex-col gap-6 lg:col-span-3">
            {priorities.length > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Prioridades</h2>
                <Card variant="default" className="divide-y divide-border p-0">
                  {priorities.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      dateKey={selectedDateKey}
                      onToggle={() => toggleTaskDone(task, selectedDateKey)}
                      onClick={() => setEditingTask(task)}
                    />
                  ))}
                </Card>
              </section>
            )}

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Agenda</h2>
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingEvent("new")}>
                  <CalendarPlus size={14} />
                  Evento
                </Button>
              </div>
              {dayEvents.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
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

            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Tareas</h2>
              <div className="mb-2">
                <QuickAddTask defaultDate={selectedDateKey} />
              </div>
              {dayTasks.length === 0 ? (
                <EmptyState icon={Plus} title="Nada pendiente para hoy" description="Añade una tarea arriba o disfruta del espacio libre." />
              ) : (
                <Card variant="default" className="divide-y divide-border p-0">
                  {dayTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      dateKey={selectedDateKey}
                      onToggle={() => toggleTaskDone(task, selectedDateKey)}
                      onClick={() => setEditingTask(task)}
                    />
                  ))}
                </Card>
              )}
            </section>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
            {activeHabits.length > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Hábitos</h2>
                <Card variant="default" className="divide-y divide-border p-0">
                  {activeHabits.map((habit) => {
                    const value = logs[habit.id]?.[selectedDateKey] ?? 0
                    return (
                      <HabitCard
                        key={habit.id}
                        habit={habit}
                        value={value}
                        streak={currentStreak(habit, logs[habit.id] ?? {}, profile?.weekStartsOn ?? 1, selectedDateKey)}
                        onStep={() => setLogValue(habit.id, selectedDateKey, value >= habit.target ? 0 : value + 1)}
                        onClick={() => navigate("/habitos")}
                      />
                    )
                  })}
                </Card>
              </section>
            )}

            {activeGoals.length > 0 && (
              <section>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Objetivos</h2>
                <Card variant="default" className="divide-y divide-border p-0">
                  {activeGoals.slice(0, 3).map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      linkedHabit={habits.find((h) => h.id === goal.linkedHabitId)}
                      habitLogs={logs[goal.linkedHabitId ?? ""] ?? {}}
                      onClick={() => navigate("/objetivos")}
                      onToggleDone={() => setGoalStatus(goal.id, "done")}
                    />
                  ))}
                </Card>
              </section>
            )}

            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Notas del día</h2>
              <Textarea
                rows={5}
                value={noteDraft}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Cualquier cosa que quieras recordar sobre hoy..."
              />
            </section>
          </div>
        </div>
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
