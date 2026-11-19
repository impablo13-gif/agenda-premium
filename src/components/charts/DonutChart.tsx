import { computeDonutSegments, type DonutSegment } from "../../lib/charts"

interface DonutChartProps {
  segments: DonutSegment[]
  size?: number
  strokeWidth?: number
  centerLabel?: string
  centerSublabel?: string
}

/** A distribution donut (macros, expense categories, asset split...) — center label carries the headline number. */
export function DonutChart({ segments, size = 120, strokeWidth = 16, centerLabel, centerSublabel }: DonutChartProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const computed = computeDonutSegments(segments, circumference)
  const center = size / 2
  const isEmpty = computed.length === 0

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {isEmpty ? (
          <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--color-surface-hover)" strokeWidth={strokeWidth} />
        ) : (
          computed.map((seg) => (
            <circle
              key={seg.label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
            />
          ))
        )}
      </svg>
      {(centerLabel || centerSublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {centerLabel && <span className="font-numeric text-lg font-semibold text-text">{centerLabel}</span>}
          {centerSublabel && <span className="text-[11px] text-text-muted">{centerSublabel}</span>}
        </div>
      )}
    </div>
  )
}
