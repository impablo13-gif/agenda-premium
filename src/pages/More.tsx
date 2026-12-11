import { Link } from "react-router-dom"
import {
  Apple,
  BarChart3,
  BookOpen,
  CalendarRange,
  ChevronRight,
  Dumbbell,
  ExternalLink,
  HeartPulse,
  NotebookText,
  Settings,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react"
import { Card } from "../components/ui/Card"
import { useProfile } from "../hooks/useProfile"
import { HAVEN_URL, isModuleEnabled } from "../lib/modules"

const ITEMS = [
  { to: "/asistente", label: "Asistente", description: "Pregunta a la IA sobre tu agenda y tareas", icon: Sparkles },
  { to: "/resumen", label: "Resumen", description: "Tu semana de un vistazo, en todos los módulos", icon: BarChart3 },
  { to: "/mes", label: "Mes", description: "Vista mensual del calendario", icon: CalendarRange },
  { to: "/finanzas", label: "Finanzas", description: "Cuentas, movimientos y pendientes de cobro", icon: Wallet },
  { to: "/fuerza", label: "Fuerza", description: "Rutina, sesiones y progresión", icon: Dumbbell },
  { to: "/nutricion", label: "Nutrición", description: "Diario de comidas y objetivos", icon: Apple },
  { to: "/bienestar", label: "Bienestar", description: "Sueño, energía y estado de ánimo", icon: HeartPulse },
  { to: "/objetivos", label: "Objetivos", description: "Metas anuales, trimestrales, mensuales y semanales", icon: Target },
  { to: "/estudio", label: "Estudio", description: "Temario de la oposición, repaso y progreso", icon: BookOpen },
  { to: "/notas", label: "Segundo cerebro", description: "Notas, ideas y referencias", icon: NotebookText },
  { to: "/ajustes", label: "Ajustes", description: "Perfil, categorías y copia de seguridad", icon: Settings },
]

export function More() {
  const { profile } = useProfile()
  const disabledModules = profile?.disabledModules ?? []
  const items = ITEMS.filter((item) => isModuleEnabled(disabledModules, item.to))

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Más</h1>
      </div>
      <div className="px-4 sm:px-6">
        <Card variant="default" className="divide-y divide-border p-0">
          {items.map((item) =>
            item.to === "/finanzas" ? (
              <a
                key={item.to}
                href={HAVEN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-surface-hover"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <item.icon size={16} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{item.label}</p>
                  <p className="text-xs text-text-muted">Se abre en Haven, tu app de finanzas</p>
                </div>
                <ExternalLink size={16} className="text-text-muted" />
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-surface-hover"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <item.icon size={16} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{item.label}</p>
                  <p className="text-xs text-text-muted">{item.description}</p>
                </div>
                <ChevronRight size={16} className="text-text-muted" />
              </Link>
            ),
          )}
        </Card>
      </div>
    </div>
  )
}
