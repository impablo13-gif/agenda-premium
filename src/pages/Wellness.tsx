import { useEffect, useMemo, useState } from "react"
import { Card } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Input, Label, Textarea } from "../components/ui/Input"
import { RadialProgress } from "../components/charts/RadialProgress"
import { useWellness } from "../hooks/useWellness"
import { useProfile } from "../hooks/useProfile"
import { averagesFor, entriesInRange } from "../lib/wellness"
import { todayKey, toDateKey, weekRange } from "../lib/date"

const SCALE = [1, 2, 3, 4, 5]
const ENERGY_LABEL: Record<number, string> = { 1: "Muy baja", 2: "Baja", 3: "Normal", 4: "Alta", 5: "Muy alta" }
const MOOD_LABEL: Record<number, string> = { 1: "Muy mal", 2: "Mal", 3: "Normal", 4: "Bien", 5: "Muy bien" }

export function Wellness() {
  const { entries, saveEntry } = useWellness()
  const { profile } = useProfile()
  const today = todayKey()
  const todayEntry = entries.find((e) => e.date === today)

  const [sleepHours, setSleepHours] = useState<number | "">(todayEntry?.sleepHours ?? "")
  const [energy, setEnergy] = useState<number | null>(todayEntry?.energy ?? null)
  const [mood, setMood] = useState<number | null>(todayEntry?.mood ?? null)
  const [notes, setNotes] = useState(todayEntry?.notes ?? "")

  useEffect(() => {
    setSleepHours(todayEntry?.sleepHours ?? "")
    setEnergy(todayEntry?.energy ?? null)
    setMood(todayEntry?.mood ?? null)
    setNotes(todayEntry?.notes ?? "")
  }, [todayEntry])

  const weekStartsOn = profile?.weekStartsOn ?? 1
  const { start, end } = useMemo(() => weekRange(new Date(), weekStartsOn), [weekStartsOn])
  const weekAverages = useMemo(
    () => averagesFor(entriesInRange(entries, toDateKey(start), toDateKey(end))),
    [entries, start, end],
  )

  function handleSave() {
    saveEntry(today, {
      sleepHours: sleepHours === "" ? null : Number(sleepHours),
      energy,
      mood,
      notes: notes.trim(),
    })
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Bienestar</h1>
      </div>

      <div className="px-4 sm:px-6">
        <Card variant="hero" className="mb-6">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Hoy</h2>

          <div className="mb-3">
            <Label htmlFor="sleep-hours">Horas de sueño</Label>
            <Input
              id="sleep-hours"
              type="number"
              min={0}
              max={24}
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-24"
            />
          </div>

          <div className="mb-3">
            <Label>Energía</Label>
            <div className="grid grid-cols-5 gap-1.5">
              {SCALE.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setEnergy(v)}
                  className={
                    "rounded-lg px-1 py-2 text-xs font-medium transition-colors " +
                    (energy === v ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                  }
                >
                  {ENERGY_LABEL[v]}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <Label>Estado de ánimo</Label>
            <div className="grid grid-cols-5 gap-1.5">
              {SCALE.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMood(v)}
                  className={
                    "rounded-lg px-1 py-2 text-xs font-medium transition-colors " +
                    (mood === v ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                  }
                >
                  {MOOD_LABEL[v]}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <Label htmlFor="wellness-notes">Notas (opcional)</Label>
            <Textarea id="wellness-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Button variant="primary" onClick={handleSave}>
            Guardar
          </Button>
        </Card>

        <section className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Esta semana</h2>
          <Card variant="default">
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col items-center gap-1.5">
                <RadialProgress
                  pct={weekAverages.sleepHours != null ? (weekAverages.sleepHours / 8) * 100 : 0}
                  label={weekAverages.sleepHours != null ? `${weekAverages.sleepHours}h` : "—"}
                  sublabel="sueño"
                  color="var(--color-mod-wellness)"
                  size={84}
                  strokeWidth={7}
                />
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RadialProgress
                  pct={weekAverages.energy != null ? (weekAverages.energy / 5) * 100 : 0}
                  label={weekAverages.energy != null ? `${weekAverages.energy}/5` : "—"}
                  sublabel="energía"
                  color="var(--color-mod-wellness)"
                  size={84}
                  strokeWidth={7}
                />
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RadialProgress
                  pct={weekAverages.mood != null ? (weekAverages.mood / 5) * 100 : 0}
                  label={weekAverages.mood != null ? `${weekAverages.mood}/5` : "—"}
                  sublabel="ánimo"
                  color="var(--color-mod-wellness)"
                  size={84}
                  strokeWidth={7}
                />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-text-muted">
              {weekAverages.daysLogged} día{weekAverages.daysLogged === 1 ? "" : "s"} registrado
              {weekAverages.daysLogged === 1 ? "" : "s"} esta semana.
            </p>
          </Card>
        </section>
      </div>
    </div>
  )
}
