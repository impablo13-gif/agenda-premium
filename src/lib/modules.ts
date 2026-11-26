// The modules a user can turn off from Ajustes → Módulos. Core destinations
// (Hoy, Semana, Mes, Tareas, Ajustes) are never in this list, so they can
// never be hidden by construction — no need to special-case them elsewhere.

export interface OptionalModule {
  /** Route path without the leading slash — doubles as the entry's key in profile.disabledModules. */
  key: string
  label: string
}

export const OPTIONAL_MODULES: OptionalModule[] = [
  { key: "habitos", label: "Hábitos" },
  { key: "finanzas", label: "Finanzas" },
  { key: "fuerza", label: "Fuerza" },
  { key: "nutricion", label: "Nutrición" },
  { key: "objetivos", label: "Objetivos" },
  { key: "estudio", label: "Estudio" },
  { key: "notas", label: "Segundo cerebro" },
  { key: "bienestar", label: "Bienestar" },
  { key: "resumen", label: "Resumen" },
]

/** `path` may be given with or without the leading slash. */
export function isModuleEnabled(disabledModules: string[], path: string): boolean {
  const key = path.startsWith("/") ? path.slice(1) : path
  return !disabledModules.includes(key)
}

/**
 * Haven already does full personal finance (its own project/database) and is
 * more complete than it'd make sense to duplicate inside AUREL, so the
 * "Finanzas" nav entry opens it directly instead of AUREL's own tracker.
 */
export const HAVEN_URL = "https://dinero-d47f8.web.app"
