import { describe, it, expect } from "vitest"
import { computeDonutSegments, computeGaugeSegments, radialStroke, sparklinePoints } from "./charts"

describe("computeDonutSegments", () => {
  it("splits the circumference proportionally and stacks offsets", () => {
    const segs = computeDonutSegments(
      [
        { value: 75, color: "a", label: "A" },
        { value: 25, color: "b", label: "B" },
      ],
      100,
    )
    expect(segs[0].pct).toBe(0.75)
    expect(segs[0].dashArray).toBe("75 25")
    expect(segs[0].dashOffset).toBe(-0)
    expect(segs[1].pct).toBe(0.25)
    expect(segs[1].dashOffset).toBe(-75)
  })

  it("drops zero-value segments and handles an all-zero input without dividing by zero", () => {
    const segs = computeDonutSegments(
      [
        { value: 0, color: "a", label: "A" },
        { value: 0, color: "b", label: "B" },
      ],
      100,
    )
    expect(segs).toEqual([])
  })
})

describe("radialStroke", () => {
  it("is a full ring at 100% and empty at 0%", () => {
    const full = radialStroke(100, 62.8)
    expect(full.dashOffset).toBeCloseTo(0, 5)
    const empty = radialStroke(0, 62.8)
    expect(empty.dashOffset).toBeCloseTo(62.8, 5)
  })

  it("clamps out-of-range percentages", () => {
    expect(radialStroke(150, 100).dashOffset).toBe(0)
    expect(radialStroke(-20, 100).dashOffset).toBe(100)
  })
})

describe("computeGaugeSegments", () => {
  it("fills the right number of segments for a given percentage", () => {
    const segs = computeGaugeSegments(50, 10, 50, 50, 40)
    expect(segs).toHaveLength(10)
    expect(segs.filter((s) => s.filled)).toHaveLength(5)
  })

  it("fills none at 0% and all at 100%", () => {
    expect(computeGaugeSegments(0, 12, 50, 50, 40).every((s) => !s.filled)).toBe(true)
    expect(computeGaugeSegments(100, 12, 50, 50, 40).every((s) => s.filled)).toBe(true)
  })

  it("clamps out-of-range percentages", () => {
    expect(computeGaugeSegments(150, 10, 50, 50, 40).filter((s) => s.filled)).toHaveLength(10)
    expect(computeGaugeSegments(-30, 10, 50, 50, 40).filter((s) => s.filled)).toHaveLength(0)
  })

  it("produces a valid SVG arc path for every segment", () => {
    const segs = computeGaugeSegments(40, 8, 50, 50, 40)
    for (const seg of segs) {
      expect(seg.path).toMatch(/^M [\d.-]+ [\d.-]+ A \d+ \d+ 0 [01] 1 [\d.-]+ [\d.-]+$/)
    }
  })
})

describe("sparklinePoints", () => {
  it("produces one point per value, scaled to fit the box", () => {
    const points = sparklinePoints([0, 5, 10], 100, 50, 0)
    const coords = points.split(" ").map((p) => p.split(",").map(Number))
    expect(coords).toHaveLength(3)
    expect(coords[0][1]).toBe(50) // lowest value -> bottom
    expect(coords[2][1]).toBe(0) // highest value -> top
  })

  it("handles a single value without dividing by zero", () => {
    expect(sparklinePoints([5], 100, 50)).toBe("50,25")
  })

  it("returns an empty string for no data", () => {
    expect(sparklinePoints([], 100, 50)).toBe("")
  })
})
