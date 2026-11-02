import { EXERCISE_CATALOG } from "../../lib/exerciseCatalog"

export const EXERCISE_DATALIST_ID = "exercise-catalog-names"

/** Rendered once per page — every exercise name <input> references it via list=. */
export function ExerciseNameDatalist() {
  return (
    <datalist id={EXERCISE_DATALIST_ID}>
      {EXERCISE_CATALOG.map((e) => (
        <option key={e.id} value={e.name} />
      ))}
    </datalist>
  )
}
