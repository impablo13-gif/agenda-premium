import { Apple, Coffee, Cookie, Moon, UtensilsCrossed, type LucideIcon } from "lucide-react"
import { MEAL_TYPE_LABEL } from "../../lib/nutrition"
import { moduleSoftBgStyle, moduleTextClass } from "../../lib/moduleAccent"
import type { FoodDiaryEntry, MealType } from "../../types"

const MEAL_TYPE_ICON: Record<MealType, LucideIcon> = {
  desayuno: Coffee,
  media_manana: Apple,
  comida: UtensilsCrossed,
  merienda: Cookie,
  cena: Moon,
  otro: UtensilsCrossed,
}

interface DiaryEntryItemProps {
  entry: FoodDiaryEntry
  onClick: () => void
}

export function DiaryEntryItem({ entry, onClick }: DiaryEntryItemProps) {
  const Icon = MEAL_TYPE_ICON[entry.mealType]

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${moduleTextClass.nutrition}`}
        style={moduleSoftBgStyle("nutrition")}
      >
        <Icon size={16} strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-text">{entry.foodName}</p>
        <p className="text-xs text-text-muted">
          {MEAL_TYPE_LABEL[entry.mealType]}
          {entry.quantityGrams != null && ` · ${entry.quantityGrams} g`}
          {` · P${entry.macros.protein} C${entry.macros.carbs} G${entry.macros.fat}`}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-text">{entry.kcal} kcal</span>
    </button>
  )
}
