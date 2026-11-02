import type { ActivityLevel, FoodDiaryEntry, Macros, NutritionGoal, NutritionProfile, Sex } from "../types"

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
  alto: 1.725,
  muy_alto: 1.9,
}

export const ACTIVITY_LEVELS: { value: ActivityLevel; label: string }[] = [
  { value: "sedentario", label: "Sedentario (poco o ningún ejercicio)" },
  { value: "ligero", label: "Ligero (ejercicio 1-3 días/semana)" },
  { value: "moderado", label: "Moderado (ejercicio 3-5 días/semana)" },
  { value: "alto", label: "Alto (ejercicio intenso 6-7 días/semana)" },
  { value: "muy_alto", label: "Muy alto (dos sesiones de entreno intensas al día)" },
]

export const NUTRITION_GOALS: { value: NutritionGoal; label: string }[] = [
  { value: "deficit", label: "Déficit / perder grasa" },
  { value: "superavit", label: "Superávit / ganar músculo" },
  { value: "mantenimiento", label: "Mantenimiento" },
  { value: "rendimiento", label: "Rendimiento en días de esfuerzo/competición" },
]

export const MEAL_TYPE_LABEL: Record<string, string> = {
  desayuno: "Desayuno",
  media_manana: "Media mañana",
  comida: "Comida",
  merienda: "Merienda",
  cena: "Cena",
  otro: "Otro",
}

function round(n: number): number {
  return Math.round(n)
}

export interface TDEEResult {
  bmr: number
  tdee: number
  targetKcal: number
  note: string
  macros: Macros
}

/** Mifflin-St Jeor BMR + activity multiplier for TDEE, then a goal-based kcal/macro target. */
export function computeTDEE(profile: {
  weightKg: number
  heightCm: number
  age: number
  sex: Sex
  activityLevel: ActivityLevel
  goal: NutritionGoal
}): TDEEResult {
  const { weightKg: w, heightCm: h, age: a, sex, activityLevel, goal } = profile
  const bmr = sex === "m" ? 10 * w + 6.25 * h - 5 * a + 5 : 10 * w + 6.25 * h - 5 * a - 161
  const tdee = bmr * (ACTIVITY_MULTIPLIERS[activityLevel] || ACTIVITY_MULTIPLIERS.moderado)

  let targetKcal = tdee
  let note = ""
  if (goal === "deficit") {
    targetKcal = tdee * 0.8
    note = "Déficit moderado (~20%) para perder grasa preservando rendimiento."
  } else if (goal === "superavit") {
    targetKcal = tdee * 1.1
    note = "Superávit moderado (~10%) para ganar músculo sin acumular grasa en exceso."
  } else if (goal === "rendimiento") {
    note = "Mantenimiento con más margen en días de esfuerzo/entreno intenso para maximizar el rendimiento."
  } else {
    note = "Mantenimiento: cubrir el gasto para sostener el nivel de entrenamiento."
  }

  const proteinGPerKg = goal === "deficit" ? 2.2 : goal === "superavit" ? 2.0 : 1.9
  const proteinG = round(w * proteinGPerKg)
  const proteinKcal = proteinG * 4
  const fatKcal = targetKcal * 0.25
  const fatG = round(fatKcal / 9)
  const carbKcal = Math.max(targetKcal - proteinKcal - fatKcal, 0)
  const carbG = round(carbKcal / 4)

  return {
    bmr: round(bmr),
    tdee: round(tdee),
    targetKcal: round(targetKcal),
    note,
    macros: { protein: proteinG, carbs: carbG, fat: fatG },
  }
}

export function entriesForDate(entries: FoodDiaryEntry[], date: string): FoodDiaryEntry[] {
  return entries.filter((e) => e.date === date)
}

export interface DailyTotals {
  kcal: number
  macros: Macros
}

export function dailyTotals(entries: FoodDiaryEntry[]): DailyTotals {
  return entries.reduce<DailyTotals>(
    (acc, e) => ({
      kcal: acc.kcal + e.kcal,
      macros: {
        protein: acc.macros.protein + e.macros.protein,
        carbs: acc.macros.carbs + e.macros.carbs,
        fat: acc.macros.fat + e.macros.fat,
      },
    }),
    { kcal: 0, macros: { protein: 0, carbs: 0, fat: 0 } },
  )
}

export function hasCompleteProfile(profile: NutritionProfile | null): profile is NutritionProfile {
  return !!profile && profile.weightKg > 0 && profile.heightCm > 0 && profile.age > 0
}
