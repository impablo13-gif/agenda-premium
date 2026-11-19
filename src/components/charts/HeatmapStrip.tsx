import clsx from "clsx"

export interface HeatmapCell {
  key: string
  /** 0 = nothing happened, 1 = full intensity */
  level: number
  title?: string
}

interface HeatmapStripProps {
  cells: HeatmapCell[]
  color?: string
  className?: string
}

/** A row of small intensity squares — habit/study consistency at a glance, newest last. */
export function HeatmapStrip({ cells, color = "var(--color-accent)", className }: HeatmapStripProps) {
  return (
    <div className={clsx("flex gap-1", className)}>
      {cells.map((cell) => (
        <span
          key={cell.key}
          title={cell.title}
          className="h-3 w-3 shrink-0 rounded-[3px]"
          style={{
            backgroundColor: cell.level <= 0 ? "var(--color-surface-hover)" : color,
            opacity: cell.level <= 0 ? 1 : Math.max(0.25, Math.min(1, cell.level)),
          }}
        />
      ))}
    </div>
  )
}
