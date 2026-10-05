import { NavLink, Outlet } from "react-router-dom"
import clsx from "clsx"
import { CalendarDays, CalendarRange, ListChecks, Settings, Sun } from "lucide-react"
import { useProfile } from "../../hooks/useProfile"
import { useTasks } from "../../hooks/useTasks"
import { useEvents } from "../../hooks/useEvents"
import { useReminderScheduler } from "../../hooks/useReminderScheduler"
import { useSyncUpcomingReminders } from "../../hooks/useSyncUpcomingReminders"
import { useAuth } from "../../lib/auth"

const NAV_ITEMS = [
  { to: "/hoy", label: "Hoy", icon: Sun },
  { to: "/semana", label: "Semana", icon: CalendarDays },
  { to: "/mes", label: "Mes", icon: CalendarRange },
  { to: "/tareas", label: "Tareas", icon: ListChecks },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
]

export function AppShell() {
  const { user } = useAuth()
  const { profile } = useProfile()
  const { tasks } = useTasks()
  const { events } = useEvents()
  useReminderScheduler(tasks, events, profile)
  useSyncUpcomingReminders(user?.uid, tasks, events)

  return (
    <div className="flex h-dvh flex-col bg-bg sm:flex-row">
      <nav className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface px-3 py-5 sm:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <img src="/pwa-64x64.png" alt="" className="h-7 w-7 rounded-lg" />
          <span className="font-display text-lg font-medium text-text">Agenda</span>
        </div>
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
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
          ))}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto pb-20 sm:pb-0">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface/95 backdrop-blur sm:hidden">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                isActive ? "text-accent" : "text-text-muted",
              )
            }
          >
            <item.icon size={20} strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
