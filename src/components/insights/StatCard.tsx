import type { LucideIcon } from "lucide-react"
import clsx from "clsx"
import { moduleSoftBgStyle, moduleTextClass, type ModuleId } from "../../lib/moduleAccent"

interface StatCardProps {
  label: string
  value: string
  detail?: string
  /** 0-100, omit to render without a progress bar. */
  pct?: number | null
  icon?: LucideIcon
  module?: ModuleId
}

export function StatCard({ label, value, detail, pct, icon: Icon, module }: StatCardProps) {
  const accentClass = module ? moduleTextClass[module] : "text-accent"

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
        {Icon && (
          <span
            className={clsx("flex h-6 w-6 items-center justify-center rounded-full", accentClass)}
            style={module ? moduleSoftBgStyle(module) : undefined}
          >
            <Icon size={12} strokeWidth={2} />
          </span>
        )}
      </div>
      <p className="mt-1 font-display text-xl font-medium text-text">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-text-muted">{detail}</p>}
      {pct != null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-hover">
          <div
            className={clsx("h-full rounded-full", !module && "bg-accent")}
            style={{
              width: `${Math.max(0, Math.min(100, pct))}%`,
              backgroundColor: module ? `var(--color-mod-${module})` : undefined,
            }}
          />
        </div>
      )}
    </div>
  )
}
