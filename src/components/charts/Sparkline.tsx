import { sparklinePoints } from "../../lib/charts"

interface SparklineProps {
  values: number[]
  width?: number
  height?: number
  className?: string
}

/** A minimal trend line — no axes, no labels, just the shape of change over time. */
export function Sparkline({ values, width = 80, height = 28, className }: SparklineProps) {
  if (values.length < 2) return null
  const points = sparklinePoints(values, width, height)

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
