import { useMemo, useState } from "react"
import { BookOpen, Repeat } from "lucide-react"
import { TemaRow } from "../components/study/TemaRow"
import { TemaDetail } from "../components/study/TemaDetail"
import { Card } from "../components/ui/Card"
import { MetricCard } from "../components/ui/MetricCard"
import { RadialProgress } from "../components/charts/RadialProgress"
import { useStudy } from "../hooks/useStudy"
import { BLOQUES, TEMAS } from "../lib/temarioData"
import { dueBucket, masteryOf } from "../lib/study"
import { todayKey } from "../lib/date"
import type { Tema } from "../types"

export function Study() {
  const { progress, tests, logStudy, logReview, addTestResult } = useStudy()
  const [selectedTema, setSelectedTema] = useState<Tema | null>(null)

  const today = todayKey()
  const dueToday = useMemo(() => TEMAS.filter((t) => dueBucket(progress[t.id], today) === "hoy"), [progress, today])

  const studiedTemas = useMemo(() => TEMAS.filter((t) => progress[t.id]?.studied), [progress])
  const avgMastery = useMemo(() => {
    if (studiedTemas.length === 0) return null
    const total = studiedTemas.reduce((sum, t) => sum + masteryOf(t, progress[t.id], tests, today).dominio, 0)
    return Math.round((total / studiedTemas.length) * 100)
  }, [studiedTemas, progress, tests, today])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Estudio</h1>
      </div>

      <div className="px-4 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-[auto_1fr]">
          <Card variant="hero" className="flex items-center gap-5">
            <RadialProgress
              pct={avgMastery ?? 0}
              label={avgMastery != null ? `${avgMastery}%` : "—"}
              sublabel="dominio medio"
              size={112}
              strokeWidth={10}
              color="var(--color-mod-study)"
            />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Temario</p>
              <p className="font-display text-xl font-semibold text-text">
                {studiedTemas.length}/{TEMAS.length} temas estudiados
              </p>
              <p className="mt-1 text-sm text-text-muted">
                {studiedTemas.length === 0 ? "Aún sin empezar" : "Dominio basado en tests y repasos"}
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="Repasos hoy" value={String(dueToday.length)} icon={Repeat} module="study" />
            <MetricCard label="Temario" value={`${studiedTemas.length}/${TEMAS.length}`} icon={BookOpen} module="study" />
          </div>
        </div>

        {dueToday.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Repaso de hoy ({dueToday.length})
            </h2>
            <Card variant="default" className="divide-y divide-border p-0">
              {dueToday.map((tema) => (
                <TemaRow
                  key={tema.id}
                  tema={tema}
                  progress={progress[tema.id]}
                  tests={tests}
                  onClick={() => setSelectedTema(tema)}
                />
              ))}
            </Card>
          </section>
        )}

        {BLOQUES.map((bloque) => {
          const temas = TEMAS.filter((t) => t.bloque === bloque.id)
          return (
            <section key={bloque.id} className="mb-6">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                {bloque.nombre} ({temas.length})
              </h2>
              <Card variant="default" className="divide-y divide-border p-0">
                {temas.map((tema) => (
                  <TemaRow
                    key={tema.id}
                    tema={tema}
                    progress={progress[tema.id]}
                    tests={tests}
                    onClick={() => setSelectedTema(tema)}
                  />
                ))}
              </Card>
            </section>
          )
        })}
      </div>

      {selectedTema && (
        <TemaDetail
          key={selectedTema.id}
          open
          onClose={() => setSelectedTema(null)}
          tema={selectedTema}
          progress={progress[selectedTema.id]}
          tests={tests}
          onLogStudy={(minutes, feeling) => logStudy(selectedTema.id, today, minutes, feeling)}
          onLogReview={(minutes, feeling) => logReview(selectedTema.id, today, minutes, feeling)}
          onLogTest={(fields) => addTestResult({ temaId: selectedTema.id, date: today, ...fields })}
        />
      )}
    </div>
  )
}
