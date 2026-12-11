import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { Input } from "../components/ui/Input"
import { useEvents } from "../hooks/useEvents"
import { useGoals } from "../hooks/useGoals"
import { useHabits } from "../hooks/useHabits"
import { useTasks } from "../hooks/useTasks"
import { ACTION_TOOLS, planAction, type Action } from "../lib/assistantActions"
import { assistantContext, assistantSystem } from "../lib/assistantContext"
import { todayKey } from "../lib/date"
import { askGemini, type ChatTurn } from "../lib/gemini"

const SUGGESTIONS = ["¿Qué tengo hoy?", "Organízame la semana", "¿Qué tengo atrasado?", "¿Qué debería priorizar?"]

export function Assistant() {
  const { tasks, loading: loadingTasks, addTask, toggleTaskDone } = useTasks()
  const { events, loading: loadingEvents, addEvent } = useEvents()
  const { habits, logs, loading: loadingHabits, setLogValue } = useHabits()
  const { goals, loading: loadingGoals } = useGoals()
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [question, setQuestion] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState<Action[]>([])
  // Saved by GeminiKeySection in Ajustes.
  const key = localStorage.getItem("aurel:gemini-key")
  const loading = loadingTasks || loadingEvents || loadingHabits || loadingGoals

  async function ask(text: string) {
    if (!key || busy || loading || !text.trim()) return
    const next: ChatTurn[] = [...turns, { role: "user", text: text.trim() }]
    setTurns(next)
    setQuestion("")
    setError("")
    setPending([])
    setBusy(true)
    try {
      const context = assistantContext({ tasks, events, habits, habitLogs: logs, goals }, todayKey())
      const { text: answer, calls } = await askGemini(key, assistantSystem(context), next, ACTION_TOOLS)
      const deps = { tasks, habits, habitLogs: logs, today: todayKey(), addTask, addEvent, toggleTaskDone, setLogValue }
      const planned = calls.map((c) => planAction(c, deps))
      const actions = planned.filter((a) => a !== null)
      const notes = [
        answer,
        actions.length ? "Revisa y confirma abajo." : "",
        planned.length > actions.length ? "Alguna acción no la he podido preparar: dime el nombre exacto y la fecha." : "",
      ]
      setTurns([...next, { role: "model", text: notes.filter(Boolean).join("\n") }])
      setPending(actions)
    } catch (e) {
      setTurns(turns)
      setQuestion(text)
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function resolve(action: Action, confirmed: boolean) {
    setPending((list) => list.filter((a) => a !== action))
    // The history records the outcome so the model knows what was really saved.
    setTurns((t) => [
      ...t.slice(0, -1),
      { role: "model", text: `${t[t.length - 1].text}\n${confirmed ? "✓ Hecho" : "✗ Descartado"}: ${action.label}` },
    ])
    // Not awaited: offline, Firestore only resolves once the server answers.
    if (confirmed) action.run().catch(() => setError(`No se ha podido guardar: ${action.label}`))
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in px-4 pb-12 sm:px-6">
      <h1 className="py-4 font-display text-xl font-medium text-text sm:text-2xl">Asistente</h1>

      {!key ? (
        <Card>
          <p className="text-sm text-text">Para usar el asistente necesitas tu clave de Google Gemini.</p>
          <Link to="/ajustes" className="mt-2 inline-block text-sm font-medium text-accent underline">
            Ponerla en Ajustes
          </Link>
        </Card>
      ) : (
        <>
          <p className="mb-3 text-xs text-text-muted">
            Cada pregunta envía a Google tu agenda de 14 días, tareas, hábitos y objetivos. En el plan gratuito, Google
            puede usarlos para mejorar sus modelos. Puede crear tareas y eventos y marcar cosas como hechas: nada se guarda
            sin que lo confirmes.
          </p>

          {turns.length === 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <Button key={s} size="sm" disabled={busy || loading} onClick={() => ask(s)}>
                  {s}
                </Button>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2" aria-live="polite">
            {turns.map((t, i) => (
              <Card
                key={i}
                variant={t.role === "user" ? "flat" : "default"}
                className={"whitespace-pre-line text-sm text-text " + (t.role === "user" ? "ml-8" : "mr-8")}
              >
                {t.text}
              </Card>
            ))}
            {pending.map((a, i) => (
              <Card key={i} className="flex flex-wrap items-center gap-2 text-sm text-text">
                <span className="min-w-0 flex-1">{a.label}</span>
                <Button size="sm" variant="primary" onClick={() => resolve(a, true)}>
                  Confirmar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => resolve(a, false)}>
                  Descartar
                </Button>
              </Card>
            ))}
            {busy && <p className="text-sm text-text-muted">Pensando…</p>}
          </div>

          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}

          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              ask(question)
            }}
          >
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Pregunta lo que quieras…"
              aria-label="Pregunta al asistente"
            />
            <Button type="submit" variant="primary" disabled={busy || loading || !question.trim()}>
              Enviar
            </Button>
          </form>
        </>
      )}
    </div>
  )
}
