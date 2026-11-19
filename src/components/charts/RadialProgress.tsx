import { radialStroke } from "../../lib/charts"

interface RadialProgressProps {
  /** 0-100 */
  pct: number
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  sublabel?: string
}

/** A progress ring — used for mastery, goal progress, daily targets, anything that reads better as "how full" than as a bar. */
export function RadialProgress({ pct, size = 72, strokeWidth = 7, color = "var(--color-accent)", label, sublabel }: RadialProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const { dashArray, dashOffset } = radialStroke(pct, circumference)
  const center = size / 2

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--color-surface-hover)" strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashArray}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.4s ease-out" }}
        />
      </svg>
      {(label || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label && <span className="font-numeric text-sm font-semibold text-text">{label}</span>}
          {sublabel && <span className="text-[10px] text-text-muted">{sublabel}</span>}
        </div>
      )}
    </div>
  )
}
