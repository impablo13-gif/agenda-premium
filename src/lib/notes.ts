import type { Note, NoteType } from "../types"

export const NOTE_TYPE_LABEL: Record<NoteType, string> = {
  nota: "Nota",
  idea: "Idea",
  decision: "Decisión",
  referencia: "Referencia",
  otro: "Otro",
}

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

/** Matches a free-text query against title, body and tags. Empty query matches everything. */
export function searchNotes(notes: Note[], query: string): Note[] {
  const q = normalize(query.trim())
  if (!q) return notes
  return notes.filter((n) => {
    const haystack = normalize(`${n.title} ${n.body} ${n.tags.join(" ")}`)
    return haystack.includes(q)
  })
}

export function allTags(notes: Note[]): string[] {
  const tags = new Set<string>()
  for (const n of notes) for (const t of n.tags) tags.add(t)
  return [...tags].sort((a, b) => a.localeCompare(b))
}

/** Pinned notes first (most recently updated first within each group). */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
}
