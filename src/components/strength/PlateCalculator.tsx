import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Input, Label } from "../ui/Input"
import { Select } from "../ui/Select"
import { calculatePlates, STANDARD_PLATES } from "../../lib/strength"

const BAR_WEIGHTS = [20, 15, 10] as const

interface PlateCalculatorProps {
  open: boolean
  onClose: () => void
}

function PlateChip({ weight, index }: { weight: number; index: number }) {
  const heaviest = STANDARD_PLATES[0]
  const widthPx = 28 + (weight / heaviest) * 20
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-md bg-mod-strength font-numeric text-xs font-semibold text-white"
      style={{ width: widthPx, height: 56, opacity: 1 - index * 0.06 }}
    >
      {weight}
    </div>
  )
}

export function PlateCalculator({ open, onClose }: PlateCalculatorProps) {
  const [target, setTarget] = useState<number | "">("")
  const [barWeight, setBarWeight] = useState(20)

  const result = calculatePlates(typeof target === "number" ? target : barWeight, barWeight)
  const hasTarget = target !== ""

  return (
    <Modal open={open} onClose={onClose} title="Calculadora de discos">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="plate-target">Peso objetivo (kg)</Label>
            <Input
              id="plate-target"
              type="number"
              min={0}
              step="0.5"
              autoFocus
              value={target}
              onChange={(e) => setTarget(e.target.value ? Number(e.target.value) : "")}
              placeholder="Ej. 100"
            />
          </div>
          <div>
            <Label htmlFor="bar-weight">Peso de la barra</Label>
            <Select id="bar-weight" value={barWeight} onChange={(e) => setBarWeight(Number(e.target.value))}>
              {BAR_WEIGHTS.map((w) => (
                <option key={w} value={w}>
                  {w} kg
                </option>
              ))}
            </Select>
          </div>
        </div>

        {hasTarget && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface-hover p-4">
            {result.perSide.length === 0 ? (
              <p className="text-sm text-text-muted">Solo la barra, sin discos.</p>
            ) : (
              <div className="flex items-center gap-1">
                {result.perSide.map((w, i) => (
                  <PlateChip key={`l-${i}`} weight={w} index={i} />
                ))}
                <div className="mx-1 h-2 w-10 shrink-0 rounded-full bg-text-muted/40" />
                {[...result.perSide].reverse().map((w, i) => (
                  <PlateChip key={`r-${i}`} weight={w} index={result.perSide.length - 1 - i} />
                ))}
              </div>
            )}
            <p className="text-xs text-text-muted">por lado, de dentro (barra) hacia fuera</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-numeric font-semibold text-text">{result.achievedWeight} kg</span>
              {result.remainder !== 0 && (
                <span className="text-xs text-text-muted">
                  (no se puede llegar exacto a {target} kg con estos discos, faltan {Math.abs(result.remainder)} kg)
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
