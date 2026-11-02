import type { CategoryColor, HabitType } from "../types"

export const HABIT_SUGGESTIONS: {
  name: string
  icon: string
  color: CategoryColor
  type: HabitType
  unit?: string
  target?: number
}[] = [
  { name: "Beber agua", icon: "Droplet", color: "blue", type: "amount", unit: "vasos", target: 8 },
  { name: "Leer", icon: "BookOpen", color: "mauve", type: "amount", unit: "min", target: 20 },
  { name: "Meditar", icon: "Brain", color: "slate", type: "check" },
  { name: "Entrenar", icon: "Dumbbell", color: "terracotta", type: "check" },
  { name: "Dormir 8h", icon: "Moon", color: "sage", type: "check" },
]
