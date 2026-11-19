// AUREL's per-module accent — a restrained highlight (an icon, a stat, a
// chart line), never a full re-skin. Tailwind needs literal class strings
// to detect them at build time, so this is a lookup map rather than
// dynamic `text-mod-${module}` concatenation (same pattern as categoryStyles.ts).

export type ModuleId = "finance" | "strength" | "nutrition" | "study" | "wellness" | "goals" | "notes" | "habits"

export const moduleTextClass: Record<ModuleId, string> = {
  finance: "text-mod-finance",
  strength: "text-mod-strength",
  nutrition: "text-mod-nutrition",
  study: "text-mod-study",
  wellness: "text-mod-wellness",
  goals: "text-mod-goals",
  notes: "text-mod-notes",
  habits: "text-mod-habits",
}

export const moduleBgClass: Record<ModuleId, string> = {
  finance: "bg-mod-finance",
  strength: "bg-mod-strength",
  nutrition: "bg-mod-nutrition",
  study: "bg-mod-study",
  wellness: "bg-mod-wellness",
  goals: "bg-mod-goals",
  notes: "bg-mod-notes",
  habits: "bg-mod-habits",
}

/** Soft background for icon badges etc. — color-mix keeps it correct across light/dark without a second token per module. */
export const moduleSoftBgStyle = (module: ModuleId): { backgroundColor: string } => ({
  backgroundColor: `color-mix(in srgb, var(--mod-${module}) 16%, transparent)`,
})
