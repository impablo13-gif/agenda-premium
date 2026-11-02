import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label } from "../ui/Input"
import { Select } from "../ui/Select"
import { ACTIVITY_LEVELS, NUTRITION_GOALS } from "../../lib/nutrition"
import type { ActivityLevel, NutritionGoal, NutritionProfile, Sex } from "../../types"

interface NutritionProfileFormProps {
  open: boolean
  onClose: () => void
  onSave: (fields: Omit<NutritionProfile, "updatedAt">) => void | Promise<void>
  initial: NutritionProfile | null
}

export function NutritionProfileForm({ open, onClose, onSave, initial }: NutritionProfileFormProps) {
  const [weightKg, setWeightKg] = useState(initial?.weightKg ?? 0)
  const [heightCm, setHeightCm] = useState(initial?.heightCm ?? 0)
  const [age, setAge] = useState(initial?.age ?? 0)
  const [sex, setSex] = useState<Sex>(initial?.sex ?? "m")
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(initial?.activityLevel ?? "moderado")
  const [goal, setGoal] = useState<NutritionGoal>(initial?.goal ?? "mantenimiento")

  const canSave = weightKg > 0 && heightCm > 0 && age > 0

  async function handleSave() {
    if (!canSave) return
    await onSave({ weightKg: Number(weightKg), heightCm: Number(heightCm), age: Number(age), sex, activityLevel, goal })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mi perfil nutricional"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={!canSave}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="np-weight">Peso (kg)</Label>
            <Input id="np-weight" type="number" min={0} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
          </div>
          <div>
            <Label htmlFor="np-height">Altura (cm)</Label>
            <Input id="np-height" type="number" min={0} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
          </div>
          <div>
            <Label htmlFor="np-age">Edad</Label>
            <Input id="np-age" type="number" min={0} value={age} onChange={(e) => setAge(Number(e.target.value))} />
          </div>
        </div>

        <div>
          <Label htmlFor="np-sex">Sexo (para la fórmula de metabolismo basal)</Label>
          <Select id="np-sex" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
            <option value="m">Hombre</option>
            <option value="f">Mujer</option>
          </Select>
        </div>

        <div>
          <Label htmlFor="np-activity">Nivel de actividad</Label>
          <Select id="np-activity" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}>
            {ACTIVITY_LEVELS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="np-goal">Objetivo</Label>
          <Select id="np-goal" value={goal} onChange={(e) => setGoal(e.target.value as NutritionGoal)}>
            {NUTRITION_GOALS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Modal>
  )
}
