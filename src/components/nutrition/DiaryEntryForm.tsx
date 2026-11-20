import { useState } from "react"
import clsx from "clsx"
import { Sparkles } from "lucide-react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { Checkbox } from "../ui/Checkbox"
import { FoodSearchPanel } from "./FoodSearchPanel"
import { MEAL_TYPE_LABEL } from "../../lib/nutrition"
import { scaleOFFProduct } from "../../lib/openFoodFacts"
import type { OFFProduct } from "../../lib/openFoodFacts"
import type { NewDiaryEntry, NewFavorite } from "../../hooks/useNutrition"
import type { FoodDiaryEntry, MealType } from "../../types"

interface DiaryEntryFormProps {
  open: boolean
  onClose: () => void
  onSave: (entry: NewDiaryEntry, saveAsFavorite?: NewFavorite) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: FoodDiaryEntry
  date: string
  defaultMealType?: MealType
}

export function DiaryEntryForm({ open, onClose, onSave, onDelete, initial, date, defaultMealType }: DiaryEntryFormProps) {
  const [mode, setMode] = useState<"search" | "manual">(initial ? "manual" : "search")
  const [mealType, setMealType] = useState<MealType>(initial?.mealType ?? defaultMealType ?? "comida")
  const [foodName, setFoodName] = useState(initial?.foodName ?? "")
  const [quantityGrams, setQuantityGrams] = useState(initial?.quantityGrams ?? "")
  const [kcal, setKcal] = useState(initial?.kcal ?? 0)
  const [protein, setProtein] = useState(initial?.macros.protein ?? 0)
  const [carbs, setCarbs] = useState(initial?.macros.carbs ?? 0)
  const [fat, setFat] = useState(initial?.macros.fat ?? 0)
  const [notes, setNotes] = useState(initial?.notes ?? "")
  const [saveFavorite, setSaveFavorite] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<OFFProduct | null>(null)

  const canSave = foodName.trim().length > 0 && kcal >= 0

  function handlePickProduct(product: OFFProduct) {
    setSelectedProduct(product)
    setFoodName(product.brand ? `${product.name} (${product.brand})` : product.name)
    setQuantityGrams(100)
    const scaled = scaleOFFProduct(product, 100)
    setKcal(scaled.kcal)
    setProtein(scaled.protein)
    setCarbs(scaled.carbs)
    setFat(scaled.fat)
    setMode("manual")
  }

  function handleQuantityChange(value: number | "") {
    setQuantityGrams(value)
    if (selectedProduct && typeof value === "number") {
      const scaled = scaleOFFProduct(selectedProduct, value)
      setKcal(scaled.kcal)
      setProtein(scaled.protein)
      setCarbs(scaled.carbs)
      setFat(scaled.fat)
    }
  }

  async function handleSave() {
    if (!canSave) return
    const quantity = quantityGrams === "" ? null : Number(quantityGrams)
    const entry: NewDiaryEntry = {
      date,
      mealType,
      foodName: foodName.trim(),
      quantityGrams: quantity,
      kcal: Number(kcal),
      macros: { protein: Number(protein), carbs: Number(carbs), fat: Number(fat) },
      notes: notes.trim(),
    }
    await onSave(
      entry,
      saveFavorite
        ? { foodName: entry.foodName, quantityGrams: entry.quantityGrams, kcal: entry.kcal, macros: entry.macros }
        : undefined,
    )
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar comida" : "Añadir comida"}
      footer={
        <>
          {initial && onDelete && (
            <Button variant="danger" onClick={onDelete} className="mr-auto">
              Eliminar
            </Button>
          )}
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
        {!initial && (
          <div className="flex gap-1 rounded-xl bg-surface-hover p-1">
            <button
              type="button"
              onClick={() => setMode("search")}
              className={clsx(
                "flex-1 rounded-lg py-1.5 text-sm font-medium transition-all",
                mode === "search" ? "bg-surface text-text shadow-soft" : "text-text-muted",
              )}
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => setMode("manual")}
              className={clsx(
                "flex-1 rounded-lg py-1.5 text-sm font-medium transition-all",
                mode === "manual" ? "bg-surface text-text shadow-soft" : "text-text-muted",
              )}
            >
              Manual
            </button>
          </div>
        )}

        {mode === "search" && !initial && <FoodSearchPanel onPick={handlePickProduct} />}

        {(mode === "manual" || initial) && (
          <>
            {selectedProduct && (
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <Sparkles size={13} className="text-mod-nutrition" />
                Datos de Open Food Facts · ajusta la cantidad y los macros se recalculan
              </div>
            )}

            <div>
              <Label htmlFor="entry-name">Alimento</Label>
              <Input
                id="entry-name"
                autoFocus={!!initial}
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                placeholder="p. ej. Pechuga de pollo a la plancha"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="entry-meal">Comida</Label>
                <Select id="entry-meal" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
                  {Object.entries(MEAL_TYPE_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="entry-grams">Cantidad (g, opcional)</Label>
                <Input
                  id="entry-grams"
                  type="number"
                  min={0}
                  value={quantityGrams}
                  onChange={(e) => handleQuantityChange(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <Label htmlFor="entry-kcal">Kcal</Label>
                <Input
                  id="entry-kcal"
                  type="number"
                  min={0}
                  value={kcal}
                  onChange={(e) => setKcal(Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="entry-protein">Proteína (g)</Label>
                <Input
                  id="entry-protein"
                  type="number"
                  min={0}
                  value={protein}
                  onChange={(e) => setProtein(Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="entry-carbs">Carbos (g)</Label>
                <Input
                  id="entry-carbs"
                  type="number"
                  min={0}
                  value={carbs}
                  onChange={(e) => setCarbs(Number(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="entry-fat">Grasa (g)</Label>
                <Input id="entry-fat" type="number" min={0} value={fat} onChange={(e) => setFat(Number(e.target.value))} />
              </div>
            </div>

            <div>
              <Label htmlFor="entry-notes">Notas (opcional)</Label>
              <Textarea id="entry-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </>
        )}

        {!initial && mode === "manual" && (
          <label className="flex items-center gap-2 text-sm font-medium text-text">
            <Checkbox size="sm" checked={saveFavorite} onChange={() => setSaveFavorite((v) => !v)} />
            Guardar como favorito para añadirlo rápido otro día
          </label>
        )}
      </div>
    </Modal>
  )
}
