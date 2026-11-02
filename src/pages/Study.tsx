import { useMemo, useState } from "react"
import { TemaRow } from "../components/study/TemaRow"
import { TemaDetail } from "../components/study/TemaDetail"
import { useStudy } from "../hooks/useStudy"
import { BLOQUES, TEMAS } from "../lib/temarioData"
import { dueBucket } from "../lib/study"
import { todayKey } from "../lib/date"
import type { Tema } from "../types"

export function Study() {
  const { progress, tests, logStudy, logReview, addTestResult } = useStudy()
  const [selectedTema, setSelectedTema] = useState<Tema | null>(null)

  const today = todayKey()
  const dueToday = useMemo(() => TEMAS.filter((t) => dueBucket(progress[t.id], today) === "hoy"), [progress, today])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Estudio</h1>
      </div>

      <div className="px-4 sm:px-6">
        {dueToday.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Repaso de hoy ({dueToday.length})
            </h2>
            <div className="divide-y divide-border rounded-xl border border-border bg-surface">
              {dueToday.map((tema) => (
                <TemaRow
                  key={tema.id}
                  tema={tema}
                  progress={progress[tema.id]}
                  tests={tests}
                  onClick={() => setSelectedTema(tema)}
                />
              ))}
            </div>
          </section>
        )}

        {BLOQUES.map((bloque) => {
          const temas = TEMAS.filter((t) => t.bloque === bloque.id)
          return (
            <section key={bloque.id} className="mb-6">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                {bloque.nombre} ({temas.length})
              </h2>
              <div className="divide-y divide-border rounded-xl border border-border bg-surface">
                {temas.map((tema) => (
                  <TemaRow
                    key={tema.id}
                    tema={tema}
                    progress={progress[tema.id]}
                    tests={tests}
                    onClick={() => setSelectedTema(tema)}
                  />
                ))}
              </div>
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
