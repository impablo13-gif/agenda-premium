import { MEAL_TYPE_LABEL } from "../../lib/nutrition"
import type { FoodDiaryEntry } from "../../types"

interface DiaryEntryItemProps {
  entry: FoodDiaryEntry
  onClick: () => void
}

export function DiaryEntryItem({ entry, onClick }: DiaryEntryItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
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
