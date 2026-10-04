import { useState } from "react"
import clsx from "clsx"
import { Sun, Moon, Monitor, Plus, Trash2, LogOut, BellRing, BellOff } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Input, Label } from "../components/ui/Input"
import { Select } from "../components/ui/Select"
import { CategoryDot } from "../components/ui/Badge"
import { useProfile } from "../hooks/useProfile"
import { useCategories } from "../hooks/useCategories"
import { useAuth } from "../lib/auth"
import {
  notificationsSupported,
  notificationPermission,
  requestNotificationPermission,
} from "../lib/notifications"
import type { CategoryColor, ThemePreference } from "../types"

const CATEGORY_COLORS: CategoryColor[] = ["sage", "blue", "mauve", "ochre", "terracotta", "slate"]

export function Settings() {
  const { profile, updateProfileFields } = useProfile()
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories()
  const { user, signOut } = useAuth()
  const [newCategory, setNewCategory] = useState("")
  const [newColor, setNewColor] = useState<CategoryColor>("slate")

  if (!profile) return null

  async function handleEnableNotifications() {
    const permission = await requestNotificationPermission()
    await updateProfileFields({ notificationsEnabled: permission === "granted" })
  }

  return (
    <div className="mx-auto max-w-xl animate-fade-in px-4 py-8 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-medium text-text">Ajustes</h1>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Apariencia</h2>
        <div className="grid grid-cols-3 gap-2">
          {([
            ["light", "Claro", Sun],
            ["dark", "Oscuro", Moon],
            ["system", "Sistema", Monitor],
          ] as const).map(([value, label, Icon]) => (
            <button
              key={value}
              onClick={() => updateProfileFields({ theme: value as ThemePreference })}
              className={clsx(
                "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors",
                profile.theme === value
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border text-text-muted hover:bg-surface-hover",
              )}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Preferencias</h2>
        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="week-start">Primer día de la semana</Label>
            <Select
              id="week-start"
              value={profile.weekStartsOn}
              onChange={(e) => updateProfileFields({ weekStartsOn: Number(e.target.value) as 0 | 1 })}
            >
              <option value={1}>Lunes</option>
              <option value={0}>Domingo</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="time-format">Formato de hora</Label>
            <Select
              id="time-format"
              value={profile.timeFormat}
              onChange={(e) => updateProfileFields({ timeFormat: e.target.value as "12h" | "24h" })}
            >
              <option value="24h">24 horas</option>
              <option value="12h">12 horas</option>
            </Select>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Recordatorios</h2>
        <div className="rounded-lg border border-border p-4">
          {!notificationsSupported() ? (
            <p className="text-sm text-text-muted">Tu navegador no admite notificaciones.</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-text">
                  {profile.notificationsEnabled ? <BellRing size={16} className="text-accent" /> : <BellOff size={16} className="text-text-muted" />}
                  Notificaciones en esta pestaña
                </div>
                {notificationPermission() !== "granted" ? (
                  <Button variant="secondary" size="sm" onClick={handleEnableNotifications}>
                    Activar
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateProfileFields({ notificationsEnabled: !profile.notificationsEnabled })}
                  >
                    {profile.notificationsEnabled ? "Desactivar" : "Activar"}
                  </Button>
                )}
              </div>
              <p className="mt-2 text-xs text-text-muted">
                Limitación real de las PWA gratuitas: los avisos funcionan mientras esta pestaña está abierta o en
                segundo plano, no si cierras el navegador por completo. Notificaciones push con el navegador
                cerrado requerirían un plan de pago (Firebase Cloud Functions + FCM).
              </p>
            </>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Categorías</h2>
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-2 rounded-lg border border-border p-2.5">
              <CategoryDot color={cat.color} />
              <Input
                value={cat.name}
                onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                className="h-8 flex-1 border-0 bg-transparent px-1 focus:ring-0"
              />
              <button onClick={() => deleteCategory(cat.id)} className="text-text-muted hover:text-danger" aria-label="Eliminar categoría">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Nueva categoría" />
            <Select value={newColor} onChange={(e) => setNewColor(e.target.value as CategoryColor)} className="w-28">
              {CATEGORY_COLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Button
              variant="secondary"
              onClick={() => {
                if (!newCategory.trim()) return
                addCategory(newCategory.trim(), newColor)
                setNewCategory("")
              }}
              aria-label="Añadir categoría"
            >
              <Plus size={16} />
            </Button>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Cuenta</h2>
        <div className="rounded-lg border border-border p-4">
          <p className="mb-3 text-sm text-text">{user?.email}</p>
          <Button variant="secondary" className="gap-2" onClick={() => signOut()}>
            <LogOut size={16} />
            Cerrar sesión
          </Button>
        </div>
      </section>
    </div>
  )
}
