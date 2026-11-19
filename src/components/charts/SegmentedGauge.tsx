import { computeGaugeSegments } from "../../lib/charts"

interface SegmentedGaugeProps {
  /** 0-100 */
  pct: number
  size?: number
  segmentCount?: number
  strokeWidth?: number
  color?: string
  label?: string
  sublabel?: string
}

/** The "fan" dial — a ring of discrete rounded ticks instead of a smooth arc, open at the bottom. */
export function SegmentedGauge({
  pct,
  size = 120,
  segmentCount = 14,
  strokeWidth = 8,
  color = "var(--color-accent)",
  label,
  sublabel,
}: SegmentedGaugeProps) {
  const center = size / 2
  const radius = center - strokeWidth
  const segments = computeGaugeSegments(pct, segmentCount, center, center, radius)

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {segments.map((seg, i) => (
          <path
            key={i}
            d={seg.path}
            fill="none"
            stroke={seg.filled ? color : "var(--color-surface-hover)"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        ))}
      </svg>
      {(label || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label && <span className="font-numeric text-2xl font-semibold text-text">{label}</span>}
          {sublabel && <span className="text-[11px] text-text-muted">{sublabel}</span>}
        </div>
      )}
    </div>
  )
}
