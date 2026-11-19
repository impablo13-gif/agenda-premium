// Pure geometry for the hand-rolled SVG chart kit (no charting dependency —
// AUREL draws donuts/rings with the stroke-dasharray circle trick, which
// needs no path-arc math and stays crisp at any size).

export interface DonutSegment {
  value: number
  color: string
  label: string
}

export interface ComputedDonutSegment extends DonutSegment {
  pct: number
  dashArray: string
  dashOffset: number
}

/** Stacks segments around a circle of the given circumference, each as a dasharray/dashoffset pair. */
export function computeDonutSegments(segments: DonutSegment[], circumference: number): ComputedDonutSegment[] {
  const total = segments.reduce((s, x) => s + x.value, 0)
  let offset = 0
  return segments
    .filter((s) => s.value > 0)
    .map((seg) => {
      const pct = total > 0 ? seg.value / total : 0
      const length = pct * circumference
      const computed: ComputedDonutSegment = {
        ...seg,
        pct,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      }
      offset += length
      return computed
    })
}

/** A single ring's stroke-dasharray/offset for a 0-100 progress value. */
export function radialStroke(pct: number, circumference: number): { dashArray: string; dashOffset: number } {
  const clamped = Math.max(0, Math.min(100, pct))
  const length = (clamped / 100) * circumference
  return { dashArray: `${circumference} ${circumference}`, dashOffset: circumference - length }
}

export interface GaugeSegment {
  path: string
  filled: boolean
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) }
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

/**
 * A dial made of discrete rounded-end segments (the "fan" gauge), open at the
 * bottom. `totalArc` is the sweep in degrees (270 = open a quarter at the
 * bottom); segments fill clockwise up to `pct`.
 */
export function computeGaugeSegments(
  pct: number,
  segmentCount: number,
  cx: number,
  cy: number,
  radius: number,
  totalArc = 270,
  gapDeg = 3,
): GaugeSegment[] {
  const clamped = Math.max(0, Math.min(100, pct))
  const filledCount = Math.round((clamped / 100) * segmentCount)
  const startAngle = 90 + totalArc / 2
  const segSpan = totalArc / segmentCount
  const segments: GaugeSegment[] = []
  for (let i = 0; i < segmentCount; i++) {
    const segStart = startAngle + i * segSpan + gapDeg / 2
    const segEnd = startAngle + (i + 1) * segSpan - gapDeg / 2
    segments.push({ path: arcPath(cx, cy, radius, segStart, segEnd), filled: i < filledCount })
  }
  return segments
}

/** Maps a series of numbers to an SVG polyline's points, fit to a width x height box. */
export function sparklinePoints(values: number[], width: number, height: number, padding = 2): string {
  if (values.length === 0) return ""
  if (values.length === 1) return `${width / 2},${height / 2}`
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const step = (width - padding * 2) / (values.length - 1)
  return values
    .map((v, i) => {
      const x = padding + i * step
      const y = padding + (height - padding * 2) * (1 - (v - min) / range)
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(" ")
}
