import { useMemo, useState } from "react"
import { Plus, Settings, Star } from "lucide-react"
import { DiaryEntryForm } from "../components/nutrition/DiaryEntryForm"
import { DiaryEntryItem } from "../components/nutrition/DiaryEntryItem"
import { NutritionProfileForm } from "../components/nutrition/NutritionProfileForm"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { IconButton } from "../components/ui/IconButton"
import { SegmentedGauge } from "../components/charts/SegmentedGauge"
import { useNutrition } from "../hooks/useNutrition"
import { computeTDEE, dailyTotals, entriesForDate, hasCompleteProfile } from "../lib/nutrition"
import { todayKey } from "../lib/date"
import type { FoodDiaryEntry, MealType } from "../types"

function guessMealType(): MealType {
  const hour = new Date().getHours()
  if (hour < 11) return "desayuno"
  if (hour < 13) return "media_manana"
  if (hour < 16) return "comida"
  if (hour < 20) return "merienda"
  return "cena"
}

function MacroBar({ label, value, target }: { label: string; value: number; target: number | null }) {
  const pct = target && target > 0 ? Math.min(100, Math.round((value / target) * 100)) : null
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-text-muted">{label}</span>
        <span className="font-medium text-text">
          {value}g{target != null && ` / ${target}g`}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-hover">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct ?? 0}%` }} />
      </div>
    </div>
  )
}

export function Nutrition() {
  const { profile, entries, favorites, saveProfile, addEntry, updateEntry, deleteEntry, addFavorite } = useNutrition()
  const [editingEntry, setEditingEntry] = useState<FoodDiaryEntry | "new" | null>(null)
  const [editingProfile, setEditingProfile] = useState(false)

  const today = todayKey()
  const todayEntries = useMemo(() => entriesForDate(entries, today), [entries, today])
  const totals = useMemo(() => dailyTotals(todayEntries), [todayEntries])
  const target = hasCompleteProfile(profile) ? computeTDEE(profile) : null

  async function quickAddFavorite(fav: (typeof favorites)[number]) {
    await addEntry({
      date: today,
      mealType: guessMealType(),
      foodName: fav.foodName,
      quantityGrams: fav.quantityGrams,
      kcal: fav.kcal,
      macros: fav.macros,
      notes: "",
    })
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Nutrición</h1>
        <IconButton aria-label="Perfil nutricional" onClick={() => setEditingProfile(true)}>
          <Settings size={18} />
        </IconButton>
      </div>

      <div className="px-4 sm:px-6">
        <Card variant="hero" className="mb-6">
          {target ? (
            <>
              <div className="flex items-center gap-5">
                <SegmentedGauge
                  pct={(totals.kcal / target.targetKcal) * 100}
                  label={String(Math.max(0, target.targetKcal - totals.kcal))}
                  sublabel="kcal restantes"
                  color="var(--color-mod-nutrition)"
                  size={128}
                  segmentCount={16}
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Hoy</p>
                  <p className="font-numeric text-2xl font-semibold text-text">
                    {totals.kcal} <span className="text-sm font-sans font-normal text-text-muted">/ {target.targetKcal} kcal</span>
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <MacroBar label="Proteína" value={totals.macros.protein} target={target.macros.protein} />
                <MacroBar label="Carbos" value={totals.macros.carbs} target={target.macros.carbs} />
                <MacroBar label="Grasa" value={totals.macros.fat} target={target.macros.fat} />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-2 text-center">
              <p className="text-sm text-text-muted">
                Completa tu perfil (peso, altura, edad) para ver tu objetivo diario de calorías y macros.
              </p>
              <Button variant="secondary" size="sm" onClick={() => setEditingProfile(true)}>
                Completar perfil
              </Button>
            </div>
          )}
        </Card>

        {favorites.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Favoritos</h2>
            <div className="flex flex-wrap gap-1.5">
              {favorites.map((f) => (
                <button
                  key={f.id}
                  onClick={() => quickAddFavorite(f)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
                >
                  <Star size={12} />
                  {f.foodName}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Diario de hoy</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingEntry("new")}>
              <Plus size={14} />
              Comida
            </Button>
          </div>
          {todayEntries.length === 0 ? (
            <EmptyState icon={Plus} title="Nada registrado hoy" description="Añade lo que has comido para llevar la cuenta." />
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {todayEntries.map((entry) => (
                <DiaryEntryItem key={entry.id} entry={entry} onClick={() => setEditingEntry(entry)} />
              ))}
            </div>
          )}
        </section>
      </div>

      <DiaryEntryForm
        key={editingEntry === "new" ? "new" : editingEntry ? editingEntry.id : "closed"}
        open={editingEntry !== null}
        onClose={() => setEditingEntry(null)}
        initial={editingEntry && editingEntry !== "new" ? editingEntry : undefined}
        date={today}
        defaultMealType={guessMealType()}
        onSave={(entry, favorite) => {
          if (editingEntry !== "new" && editingEntry) updateEntry(editingEntry.id, entry)
          else addEntry(entry)
          if (favorite) addFavorite(favorite)
        }}
        onDelete={
          editingEntry && editingEntry !== "new"
            ? () => {
                deleteEntry(editingEntry.id)
                setEditingEntry(null)
              }
            : undefined
        }
      />

      <NutritionProfileForm
        open={editingProfile}
        onClose={() => setEditingProfile(false)}
        initial={profile}
        onSave={saveProfile}
      />
    </div>
  )
}
