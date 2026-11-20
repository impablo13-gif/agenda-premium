import clsx from "clsx"
import { Repeat } from "lucide-react"
import { Checkbox } from "../ui/Checkbox"
import { CategoryDot, PriorityBadge } from "../ui/Badge"
import { useCategories } from "../../hooks/useCategories"
import type { Task } from "../../types"

interface TaskItemProps {
  task: Task
  dateKey?: string
  onToggle: () => void
  onClick: () => void
}

export function TaskItem({ task, dateKey, onToggle, onClick }: TaskItemProps) {
  const { categories } = useCategories()
  const category = categories.find((c) => c.id === task.categoryId)
  const isDone = task.recurrence ? task.completedDates.includes(dateKey ?? task.dueDate ?? "") : task.done
  const doneSubtasks = task.subtasks.filter((s) => s.done).length

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      className={clsx(
        "group relative flex items-start gap-3 rounded-lg py-2.5 pl-3 pr-2 outline-none transition-all duration-200 hover:bg-surface-hover focus-visible:bg-surface-hover",
        isDone && "opacity-60",
      )}
    >
      {(task.priority === "high" || task.priority === "medium") && (
        <span
          className={clsx(
            "absolute left-0 top-2 bottom-2 w-1 rounded-full",
            task.priority === "high" ? "bg-danger" : "bg-cat-ochre",
          )}
        />
      )}
      <div
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
      >
        <Checkbox checked={isDone} onChange={onToggle} />
      </div>
      <div className="min-w-0 flex-1">
        <p className={clsx("text-sm text-text transition-colors", isDone && "text-text-muted line-through")}>
          {task.title}
        </p>
        {(category || task.priority !== "none" || task.subtasks.length > 0 || task.recurrence) && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {category && <CategoryDot color={category.color} />}
            <PriorityBadge priority={task.priority} />
            {task.recurrence && <Repeat size={12} className="text-text-muted" />}
            {task.subtasks.length > 0 && (
              <span className="text-xs text-text-muted">
                {doneSubtasks}/{task.subtasks.length}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
