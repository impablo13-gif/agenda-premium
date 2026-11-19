import type { LucideIcon } from "lucide-react"
import clsx from "clsx"
import { moduleSoftBgStyle, moduleTextClass, type ModuleId } from "../../lib/moduleAccent"

interface AreaStatusChipProps {
  icon: LucideIcon
  module: ModuleId
  label: string
  status: string
  /** Visually marks the area as "done" for today (softer, checked look). */
  done?: boolean
  onClick: () => void
}

/** A compact "how's this area doing today" tile — the row of them on Hoy is the whole point of the command-center redesign: one glance, every area. */
export function AreaStatusChip({ icon: Icon, module, label, status, done, onClick }: AreaStatusChipProps) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex flex-col items-start gap-2 rounded-2xl border border-border bg-surface p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised",
        done && "opacity-70",
      )}
    >
      <span
        className={clsx("flex h-8 w-8 items-center justify-center rounded-full", moduleTextClass[module])}
        style={moduleSoftBgStyle(module)}
      >
        <Icon size={15} strokeWidth={2} />
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
        <p className="text-sm font-medium text-text">{status}</p>
      </div>
    </button>
  )
}
