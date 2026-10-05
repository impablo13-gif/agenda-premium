import { useState, useEffect } from "react"
import { Check } from "lucide-react"
import { addWeeks, subWeeks } from "date-fns"
import { Textarea, Label } from "../components/ui/Input"
import { Button } from "../components/ui/Button"
import { DateNav } from "../components/layout/DateNav"
import { useWeeklyReview } from "../hooks/useWeeklyReviews"
import { useProfile } from "../hooks/useProfile"
import { formatHuman, weekRange, toDateKey } from "../lib/date"

export function WeeklyReview() {
  const { profile } = useProfile()
  const weekStartsOn = profile?.weekStartsOn ?? 1
  const [anchor, setAnchor] = useState(new Date())
  const { start, end } = weekRange(anchor, weekStartsOn)
  const weekKey = toDateKey(start)
  const { review, saveReview } = useWeeklyReview(weekKey)

  const [wins, setWins] = useState("")
  const [improvements, setImprovements] = useState("")
  const [nextPriorities, setNextPriorities] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setWins(review?.wins ?? "")
    setImprovements(review?.improvements ?? "")
    setNextPriorities(review?.nextPriorities ?? "")
  }, [review])

  async function handleSave() {
    await saveReview({ wins, improvements, nextPriorities, completedAt: Date.now() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-xl animate-fade-in pb-8">
      <DateNav
        label={`${formatHuman(start, "d MMM")} — ${formatHuman(end, "d MMM yyyy")}`}
        onPrev={() => setAnchor((d) => subWeeks(d, 1))}
        onNext={() => setAnchor((d) => addWeeks(d, 1))}
        onToday={() => setAnchor(new Date())}
      />
      <div className="px-4 sm:px-6">
        <p className="mb-6 text-sm text-text-muted">
          Un momento breve para celebrar lo logrado y decidir lo que de verdad importa la semana siguiente.
          {review?.completedAt && " Ya la completaste — puedes revisarla o ajustarla."}
        </p>

        <div className="flex flex-col gap-5">
          <div>
            <Label htmlFor="wins">¿Qué salió bien esta semana?</Label>
            <Textarea id="wins" rows={3} value={wins} onChange={(e) => setWins(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="improvements">¿Qué te gustaría mejorar?</Label>
            <Textarea id="improvements" rows={3} value={improvements} onChange={(e) => setImprovements(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="next">Tus 3 prioridades para la semana siguiente</Label>
            <Textarea id="next" rows={3} value={nextPriorities} onChange={(e) => setNextPriorities(e.target.value)} />
          </div>
          <Button variant="primary" className="w-full gap-2" onClick={handleSave}>
            {saved ? <Check size={16} /> : null}
            {saved ? "Guardado" : "Guardar revisión"}
          </Button>
        </div>
      </div>
    </div>
  )
}
