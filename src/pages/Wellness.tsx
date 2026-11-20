import { useEffect, useMemo, useState } from "react"
import { Card } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Input, Label, Textarea } from "../components/ui/Input"
import { RadialProgress } from "../components/charts/RadialProgress"
import { EmojiScale, type EmojiScaleOption } from "../components/wellness/EmojiScale"
import { useWellness } from "../hooks/useWellness"
import { useProfile } from "../hooks/useProfile"
import { averagesFor, entriesInRange } from "../lib/wellness"
import { todayKey, toDateKey, weekRange } from "../lib/date"

const ENERGY_OPTIONS: EmojiScaleOption[] = [
  { value: 1, emoji: "🪫", label: "Muy baja" },
  { value: 2, emoji: "😴", label: "Baja" },
  { value: 3, emoji: "😐", label: "Normal" },
  { value: 4, emoji: "🙂", label: "Alta" },
  { value: 5, emoji: "⚡", label: "Muy alta" },
]

const MOOD_OPTIONS: EmojiScaleOption[] = [
  { value: 1, emoji: "😞", label: "Muy mal" },
  { value: 2, emoji: "🙁", label: "Mal" },
  { value: 3, emoji: "😐", label: "Normal" },
  { value: 4, emoji: "🙂", label: "Bien" },
  { value: 5, emoji: "😄", label: "Muy bien" },
]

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
            <EmojiScale value={energy} onChange={setEnergy} options={ENERGY_OPTIONS} />
          </div>

          <div className="mb-3">
            <Label>Estado de ánimo</Label>
            <EmojiScale value={mood} onChange={setMood} options={MOOD_OPTIONS} />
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
