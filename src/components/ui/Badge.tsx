import clsx from "clsx"
import type { CategoryColor, Priority } from "../../types"
import { categoryDotClass } from "../../lib/categoryStyles"

export function CategoryDot({ color, className }: { color: CategoryColor; className?: string }) {
  return <span className={clsx("inline-block h-2 w-2 rounded-full", categoryDotClass[color], className)} />
}

export function CategoryBadge({ name, color }: { name: string; color: CategoryColor }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-text-muted">
      <CategoryDot color={color} />
      {name}
    </span>
  )
}

const priorityLabels: Record<Priority, string> = {
  none: "",
  low: "Baja",
  medium: "Media",
  high: "Alta",
}

const priorityClasses: Record<Priority, string> = {
  none: "",
  low: "text-text-muted bg-surface-hover",
  medium: "text-cat-ochre bg-[color-mix(in_srgb,var(--color-cat-ochre)_15%,transparent)]",
  high: "text-danger bg-danger-soft",
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === "none") return null
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium", priorityClasses[priority])}>
      {priorityLabels[priority]}
    </span>
  )
}
