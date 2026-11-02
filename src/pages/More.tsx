import { Link } from "react-router-dom"
import { Apple, CalendarRange, ChevronRight, Dumbbell, Settings, Wallet } from "lucide-react"

const ITEMS = [
  { to: "/mes", label: "Mes", description: "Vista mensual del calendario", icon: CalendarRange },
  { to: "/finanzas", label: "Finanzas", description: "Cuentas, movimientos y pendientes de cobro", icon: Wallet },
  { to: "/fuerza", label: "Fuerza", description: "Rutina, sesiones y progresión", icon: Dumbbell },
  { to: "/nutricion", label: "Nutrición", description: "Diario de comidas y objetivos", icon: Apple },
  { to: "/ajustes", label: "Ajustes", description: "Perfil, categorías y copia de seguridad", icon: Settings },
]

export function More() {
  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Más</h1>
      </div>
      <div className="px-4 sm:px-6">
        <div className="divide-y divide-border rounded-xl border border-border bg-surface">
          {ITEMS.map((item) => (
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
          ))}
        </div>
      </div>
    </div>
  )
}
