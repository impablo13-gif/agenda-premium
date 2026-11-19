import type { LucideIcon } from "lucide-react"
import { TrendingDown, TrendingUp } from "lucide-react"
import clsx from "clsx"
import { Card } from "./Card"
import { Sparkline } from "../charts/Sparkline"
import { moduleSoftBgStyle, moduleTextClass, type ModuleId } from "../../lib/moduleAccent"

interface MetricCardProps {
  label: string
  value: string
  icon?: LucideIcon
  module?: ModuleId
  /** Positive renders green with an up arrow, negative red with a down arrow. */
  trend?: number | null
  trendLabel?: string
  sparkline?: number[]
  onClick?: () => void
  className?: string
}

export function MetricCard({ label, value, icon: Icon, module, trend, trendLabel, sparkline, onClick, className }: MetricCardProps) {
  const accentClass = module ? moduleTextClass[module] : "text-accent"

  return (
    <Card
      variant="default"
      interactive={!!onClick}
      onClick={onClick}
      className={clsx("flex flex-col gap-3", className)}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
        {Icon && (
          <span
            className={clsx("flex h-7 w-7 items-center justify-center rounded-full", accentClass)}
            style={module ? moduleSoftBgStyle(module) : undefined}
          >
            <Icon size={14} strokeWidth={2} />
          </span>
        )}
      </div>

      <p className="font-numeric text-2xl font-semibold tracking-tight text-text">{value}</p>

      {(trend != null || sparkline) && (
        <div className="flex items-center justify-between gap-2">
          {trend != null ? (
            <span
              className={clsx(
                "inline-flex items-center gap-1 text-xs font-medium",
                trend >= 0 ? "text-success" : "text-danger",
              )}
            >
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend)}
              {trendLabel && <span className="font-normal text-text-muted">{trendLabel}</span>}
            </span>
          ) : (
            <span />
          )}
          {sparkline && sparkline.length > 1 && (
            <Sparkline values={sparkline} width={64} height={24} className={accentClass} />
          )}
        </div>
      )}
    </Card>
  )
}
