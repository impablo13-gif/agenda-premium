import { NavLink, Outlet, useLocation } from "react-router-dom"
import clsx from "clsx"
import {
  Apple,
  BarChart3,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Dumbbell,
  ExternalLink,
  Flame,
  HeartPulse,
  ListChecks,
  MoreHorizontal,
  NotebookText,
  Settings,
  Sparkles,
  Sun,
  Target,
  Wallet,
} from "lucide-react"
import { useProfile } from "../../hooks/useProfile"
import { useTasks } from "../../hooks/useTasks"
import { useEvents } from "../../hooks/useEvents"
import { useReminderScheduler } from "../../hooks/useReminderScheduler"
import { useSyncUpcomingReminders } from "../../hooks/useSyncUpcomingReminders"
import { useAuth } from "../../lib/auth"
import { HAVEN_URL, isModuleEnabled } from "../../lib/modules"

// Desktop sidebar has room to list every module flat. The mobile bottom bar
// doesn't (5 tabs is about the limit before it feels cramped), so it shows
// the most-used destinations plus a "Más" tab for everything else — the
// same pattern as apps with more sections than tabs (e.g. iOS Settings/App
// Store). As more modules (Finance, Strength, Nutrition...) land, they join
// the sidebar and the "Más" list, not the primary four.
const SIDEBAR_NAV = [
  { to: "/hoy", label: "Hoy", icon: Sun },
  { to: "/asistente", label: "Asistente", icon: Sparkles },
  { to: "/resumen", label: "Resumen", icon: BarChart3 },
  { to: "/semana", label: "Semana", icon: CalendarDays },
  { to: "/mes", label: "Mes", icon: CalendarRange },
  { to: "/tareas", label: "Tareas", icon: ListChecks },
  { to: "/habitos", label: "Hábitos", icon: Flame },
  { to: "/finanzas", label: "Finanzas", icon: Wallet },
  { to: "/fuerza", label: "Fuerza", icon: Dumbbell },
  { to: "/nutricion", label: "Nutrición", icon: Apple },
  { to: "/bienestar", label: "Bienestar", icon: HeartPulse },
  { to: "/objetivos", label: "Objetivos", icon: Target },
  { to: "/estudio", label: "Estudio", icon: BookOpen },
  { to: "/notas", label: "Segundo cerebro", icon: NotebookText },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
]

const MOBILE_PRIMARY_NAV = [
  { to: "/hoy", label: "Hoy", icon: Sun },
  { to: "/semana", label: "Semana", icon: CalendarDays },
  { to: "/tareas", label: "Tareas", icon: ListChecks },
  { to: "/habitos", label: "Hábitos", icon: Flame },
]

const MOBILE_SECONDARY_PATHS = [
  "/mas",
  "/asistente",
  "/resumen",
  "/mes",
  "/finanzas",
  "/fuerza",
  "/nutricion",
  "/bienestar",
  "/objetivos",
  "/estudio",
  "/notas",
  "/ajustes",
  "/revision-semanal",
]

export function AppShell() {
  const { user } = useAuth()
  const { profile } = useProfile()
  const { tasks } = useTasks()
  const { events } = useEvents()
  useReminderScheduler(tasks, events, profile)
  useSyncUpcomingReminders(user?.uid, tasks, events)
  const location = useLocation()
  const onSecondaryPath = MOBILE_SECONDARY_PATHS.some((p) => location.pathname.startsWith(p))
  const disabledModules = profile?.disabledModules ?? []
  const sidebarNav = SIDEBAR_NAV.filter((item) => isModuleEnabled(disabledModules, item.to))
  const mobilePrimaryNav = MOBILE_PRIMARY_NAV.filter((item) => isModuleEnabled(disabledModules, item.to))

  return (
    <div className="flex h-dvh flex-col bg-bg sm:flex-row">
      <nav className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface px-3 py-5 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <img src={`${import.meta.env.BASE_URL}pwa-64x64.png`} alt="" className="h-7 w-7 rounded-lg" />
          <span className="font-display text-lg font-semibold tracking-tight text-text">AUREL</span>
        </div>
        <div className="flex flex-col gap-1">
          {sidebarNav.map((item) =>
            item.to === "/finanzas" ? (
              <a
                key={item.to}
                href={HAVEN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-hover hover:text-text"
              >
                <item.icon size={18} strokeWidth={1.75} />
                {item.label}
                <ExternalLink size={13} className="ml-auto shrink-0 text-text-muted" />
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-soft text-accent"
                      : "text-text-muted hover:bg-surface-hover hover:text-text",
                  )
                }
              >
                <item.icon size={18} strokeWidth={1.75} />
                {item.label}
              </NavLink>
            ),
          )}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto pb-24 sm:pb-0">
        <Outlet />
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-[28px] border border-border bg-surface/90 px-1 py-2 shadow-floating backdrop-blur-md sm:hidden">
        {mobilePrimaryNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                "flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-medium transition-colors",
                isActive ? "bg-accent-soft text-accent" : "text-text-muted",
              )
            }
          >
            <item.icon size={19} strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/mas"
          className={clsx(
            "flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-medium transition-colors",
            onSecondaryPath ? "bg-accent-soft text-accent" : "text-text-muted",
          )}
        >
          <MoreHorizontal size={19} strokeWidth={1.75} />
          Más
        </NavLink>
      </nav>
    </div>
  )
}
