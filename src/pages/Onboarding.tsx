import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Sun, Moon, Monitor, Check } from "lucide-react"
import clsx from "clsx"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { Input, Label } from "../components/ui/Input"
import { useProfile } from "../hooks/useProfile"
import { useTasks } from "../hooks/useTasks"
import { todayKey } from "../lib/date"
import type { ThemePreference } from "../types"

const STEPS = ["bienvenida", "preferencias", "primera-tarea"] as const

export function Onboarding() {
  const { profile, updateProfileFields } = useProfile()
  const { addTask } = useTasks()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [theme, setTheme] = useState<ThemePreference>("system")
  const [weekStartsOn, setWeekStartsOn] = useState<0 | 1>(1)
  const [timeFormat, setTimeFormat] = useState<"12h" | "24h">("24h")
  const [firstTask, setFirstTask] = useState("")

  async function finish() {
    await updateProfileFields({ theme, weekStartsOn, timeFormat, onboarded: true })
    if (firstTask.trim()) {
      await addTask({
        title: firstTask.trim(),
        notes: "",
        done: false,
        dueDate: todayKey(),
        reminderTime: null,
        reminderAt: null,
        priority: "none",
        categoryId: null,
        subtasks: [],
        recurrence: null,
      })
    }
    navigate("/hoy")
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4">
      <Card variant="hero" className="w-full max-w-md animate-rise-in">
        <div className="mb-6 flex gap-1.5">
          {STEPS.map((_, i) => (
            <div key={i} className={clsx("h-1 flex-1 rounded-full", i <= step ? "bg-accent" : "bg-border")} />
          ))}
        </div>

        {step === 0 && (
          <div className="flex flex-col items-center gap-4 text-center">
            <img src={`${import.meta.env.BASE_URL}pwa-64x64.png`} alt="" className="h-14 w-14 rounded-2xl" />
            <h1 className="font-display text-2xl font-medium text-text">
              Hola{profile?.displayName ? `, ${profile.displayName}` : ""}
            </h1>
            <p className="text-sm text-text-muted">
              AUREL combina tu calendario, tareas, hábitos, finanzas, fuerza, nutrición, estudio y más en un solo
              lugar. Vamos a configurar lo esencial en menos de un minuto.
            </p>
            <Button variant="primary" className="w-full" onClick={() => setStep(1)}>
              Empezar
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <h2 className="font-display text-xl font-medium text-text">Tus preferencias</h2>
            <div>
              <Label>Tema</Label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ["light", "Claro", Sun],
                  ["dark", "Oscuro", Moon],
                  ["system", "Sistema", Monitor],
                ] as const).map(([value, label, Icon]) => (
                  <button
                    key={value}
                    onClick={() => setTheme(value)}
                    className={clsx(
                      "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors",
                      theme === value ? "border-accent bg-accent-soft text-accent" : "border-border text-text-muted hover:bg-surface-hover",
                    )}
                  >
                    <Icon size={18} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Primer día de la semana</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setWeekStartsOn(1)}
                  className={clsx(
                    "rounded-lg border p-2.5 text-sm font-medium transition-colors",
                    weekStartsOn === 1 ? "border-accent bg-accent-soft text-accent" : "border-border text-text-muted hover:bg-surface-hover",
                  )}
                >
                  Lunes
                </button>
                <button
                  onClick={() => setWeekStartsOn(0)}
                  className={clsx(
                    "rounded-lg border p-2.5 text-sm font-medium transition-colors",
                    weekStartsOn === 0 ? "border-accent bg-accent-soft text-accent" : "border-border text-text-muted hover:bg-surface-hover",
                  )}
                >
                  Domingo
                </button>
              </div>
            </div>
            <div>
              <Label>Formato de hora</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTimeFormat("24h")}
                  className={clsx(
                    "rounded-lg border p-2.5 text-sm font-medium transition-colors",
                    timeFormat === "24h" ? "border-accent bg-accent-soft text-accent" : "border-border text-text-muted hover:bg-surface-hover",
                  )}
                >
                  24 horas
                </button>
                <button
                  onClick={() => setTimeFormat("12h")}
                  className={clsx(
                    "rounded-lg border p-2.5 text-sm font-medium transition-colors",
                    timeFormat === "12h" ? "border-accent bg-accent-soft text-accent" : "border-border text-text-muted hover:bg-surface-hover",
                  )}
                >
                  12 horas
                </button>
              </div>
            </div>
            <Button variant="primary" className="w-full" onClick={() => setStep(2)}>
              Continuar
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-xl font-medium text-text">Tu primera tarea</h2>
            <p className="text-sm text-text-muted">¿Qué quieres recordar hoy? Puedes dejarlo en blanco y empezar desde cero.</p>
            <Input
              autoFocus
              value={firstTask}
              onChange={(e) => setFirstTask(e.target.value)}
              placeholder="Ej. Revisar la agenda de la semana"
              onKeyDown={(e) => e.key === "Enter" && finish()}
            />
            <Button variant="primary" className="w-full gap-2" onClick={finish}>
              <Check size={16} />
              Empezar a usar AUREL
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
