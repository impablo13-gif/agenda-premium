import { useMemo, useState } from "react"
import clsx from "clsx"
import { Search, ListTodo, Plus } from "lucide-react"
import { TaskItem } from "../components/tasks/TaskItem"
import { TaskForm } from "../components/tasks/TaskForm"
import { QuickAddTask } from "../components/tasks/QuickAddTask"
import { EmptyState } from "../components/ui/EmptyState"
import { Input } from "../components/ui/Input"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { useTasks } from "../hooks/useTasks"
import { todayKey } from "../lib/date"
import type { Task } from "../types"

type Filter = "todas" | "hoy" | "proximas" | "vencidas" | "completadas"

const FILTERS: { key: Filter; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "hoy", label: "Hoy" },
  { key: "proximas", label: "Próximas" },
  { key: "vencidas", label: "Vencidas" },
  { key: "completadas", label: "Completadas" },
]

export function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskDone } = useTasks()
  const [filter, setFilter] = useState<Filter>("todas")
  const [search, setSearch] = useState("")
  const [editingTask, setEditingTask] = useState<Task | "new" | null>(null)

  const today = todayKey()

  const filtered = useMemo(() => {
    let list = tasks
    switch (filter) {
      case "hoy":
        list = tasks.filter((t) => t.dueDate === today || (t.recurrence && !t.done))
        break
      case "proximas":
        list = tasks.filter((t) => (!t.recurrence && t.dueDate && t.dueDate > today && !t.done) || !!t.recurrence)
        break
      case "vencidas":
        list = tasks.filter((t) => !t.recurrence && t.dueDate && t.dueDate < today && !t.done)
        break
      case "completadas":
        list = tasks.filter((t) => !t.recurrence && t.done)
        break
      default:
        list = tasks.filter((t) => !t.recurrence ? !t.done : true)
    }
    if (search.trim()) {
      list = list.filter((t) => t.title.toLowerCase().includes(search.trim().toLowerCase()))
    }
    return [...list].sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
  }, [tasks, filter, search, today])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 pt-6 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-display text-2xl font-medium text-text">Tareas</h1>
          <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => setEditingTask("new")}>
            <Plus size={15} />
            Nueva tarea
          </Button>
        </div>

        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={clsx(
                "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                filter === f.key
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border text-text-muted hover:bg-surface-hover",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative mb-4">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar tareas..." className="pl-9" />
        </div>

        <div className="mb-4">
          <QuickAddTask defaultDate={filter === "hoy" ? today : null} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ListTodo} title="No hay tareas aquí" description="Prueba otro filtro o añade una nueva tarea." />
        ) : (
          <Card variant="default" className="divide-y divide-border p-0">
            {filtered.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                dateKey={task.dueDate ?? today}
                onToggle={() => toggleTaskDone(task, task.dueDate ?? today)}
                onClick={() => setEditingTask(task)}
              />
            ))}
          </Card>
        )}
      </div>

      <TaskForm
        key={editingTask === "new" ? "new" : (editingTask?.id ?? "closed")}
        open={editingTask !== null}
        onClose={() => setEditingTask(null)}
        initial={editingTask && editingTask !== "new" ? editingTask : undefined}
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
    </div>
  )
}
