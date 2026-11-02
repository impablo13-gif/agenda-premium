import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label } from "../ui/Input"
import { Select } from "../ui/Select"
import { MASTERY_STATE_LABEL, masteryOf } from "../../lib/study"
import { todayKey } from "../../lib/date"
import type { StudyFeeling, Tema, TemaProgress, TestResult } from "../../types"

interface TemaDetailProps {
  open: boolean
  onClose: () => void
  tema: Tema
  progress: TemaProgress | undefined
  tests: TestResult[]
  onLogStudy: (minutes: number, feeling?: StudyFeeling) => void | Promise<void>
  onLogReview: (minutes: number, feeling: StudyFeeling) => void | Promise<void>
  onLogTest: (fields: { total: number; correct: number; wrong: number; blank: number }) => void | Promise<void>
}

const PRIO_LABEL: Record<number, string> = { 1: "Núcleo", 2: "Importante", 3: "Secundario", 4: "Complementario" }
const FEELING_LABEL: Record<StudyFeeling, string> = { facil: "Fácil", normal: "Normal", dificil: "Difícil" }

export function TemaDetail({ open, onClose, tema, progress, tests, onLogStudy, onLogReview, onLogTest }: TemaDetailProps) {
  const [minutes, setMinutes] = useState(30)
  const [feeling, setFeeling] = useState<StudyFeeling>("normal")
  const [testTotal, setTestTotal] = useState(10)
  const [testCorrect, setTestCorrect] = useState(0)
  const [testWrong, setTestWrong] = useState(0)
  const [testBlank, setTestBlank] = useState(0)

  const mastery = masteryOf(tema, progress, tests, todayKey())

  return (
    <Modal open={open} onClose={onClose} title={tema.titulo} footer={<Button onClick={onClose}>Cerrar</Button>}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
          <span className="rounded-full bg-surface-hover px-2 py-0.5 font-medium text-text">Tema {tema.num}</span>
          <span>{PRIO_LABEL[tema.prio]}</span>
          <span>· Ejercicio {tema.ej}</span>
        </div>

        {tema.why && <p className="text-sm text-text-muted">{tema.why}</p>}

        <div className="rounded-lg border border-border p-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-text">{MASTERY_STATE_LABEL[mastery.estado]}</span>
            <span className="text-sm font-semibold text-text">{Math.round(mastery.dominio * 100)}%</span>
          </div>
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-surface-hover">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round(mastery.dominio * 100)}%` }} />
          </div>
          {mastery.motivos.map((m, i) => (
            <p key={i} className="text-xs text-text-muted">
              {m}
            </p>
          ))}
        </div>

        <div className="rounded-lg border border-border p-3">
          <p className="mb-2 text-sm font-medium text-text">{progress?.studied ? "Registrar repaso" : "Marcar como estudiado"}</p>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="study-minutes">Minutos</Label>
              <Input id="study-minutes" type="number" min={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
            </div>
            <div className="flex-1">
              <Label htmlFor="study-feeling">Sensación</Label>
              <Select id="study-feeling" value={feeling} onChange={(e) => setFeeling(e.target.value as StudyFeeling)}>
                {(Object.entries(FEELING_LABEL) as [StudyFeeling, string][]).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              variant="primary"
              onClick={() =>
                progress?.studied ? onLogReview(minutes, feeling) : onLogStudy(minutes, feeling)
              }
            >
              Guardar
            </Button>
          </div>
        </div>

        {progress?.studied && (
          <div className="rounded-lg border border-border p-3">
            <p className="mb-2 text-sm font-medium text-text">Registrar test</p>
            <div className="mb-2 grid grid-cols-4 gap-2">
              <div>
                <Label htmlFor="test-total">Total</Label>
                <Input id="test-total" type="number" min={0} value={testTotal} onChange={(e) => setTestTotal(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="test-correct">Aciertos</Label>
                <Input id="test-correct" type="number" min={0} value={testCorrect} onChange={(e) => setTestCorrect(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="test-wrong">Errores</Label>
                <Input id="test-wrong" type="number" min={0} value={testWrong} onChange={(e) => setTestWrong(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="test-blank">Blancos</Label>
                <Input id="test-blank" type="number" min={0} value={testBlank} onChange={(e) => setTestBlank(Number(e.target.value))} />
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={() => onLogTest({ total: testTotal, correct: testCorrect, wrong: testWrong, blank: testBlank })}
            >
              Guardar test
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}
