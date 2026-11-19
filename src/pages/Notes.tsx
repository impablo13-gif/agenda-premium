import { useMemo, useState } from "react"
import { Plus, Search } from "lucide-react"
import { NoteCard } from "../components/notes/NoteCard"
import { NoteForm } from "../components/notes/NoteForm"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { Card } from "../components/ui/Card"
import { useNotes } from "../hooks/useNotes"
import { allTags, searchNotes, sortNotes } from "../lib/notes"
import type { Note } from "../types"

export function Notes() {
  const { notes, loading, addNote, updateNote, deleteNote } = useNotes()
  const [editingNote, setEditingNote] = useState<Note | "new" | null>(null)
  const [query, setQuery] = useState("")
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const visible = useMemo(() => notes.filter((n) => !n.archived), [notes])
  const tags = useMemo(() => allTags(visible), [visible])
  const filtered = useMemo(() => {
    const byQuery = searchNotes(visible, query)
    return sortNotes(activeTag ? byQuery.filter((n) => n.tags.includes(activeTag)) : byQuery)
  }, [visible, query, activeTag])

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Segundo cerebro</h1>
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingNote("new")}>
          <Plus size={14} />
          Nota
        </Button>
      </div>

      <div className="px-4 sm:px-6">
        <div className="relative mb-3">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar notas..." className="pl-9" />
        </div>

        {tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag((t) => (t === tag ? null : tag))}
                className={
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors " +
                  (activeTag === tag
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-surface text-text-muted hover:border-accent hover:text-text")
                }
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 ? (
          <EmptyState
            icon={Plus}
            title={visible.length === 0 ? "Sin notas todavía" : "Sin resultados"}
            description={
              visible.length === 0
                ? "Guarda ideas, decisiones o referencias para encontrarlas luego."
                : "Prueba con otra búsqueda o etiqueta."
            }
          />
        ) : (
          <Card variant="default" className="divide-y divide-border p-0">
            {filtered.map((note) => (
              <NoteCard key={note.id} note={note} onClick={() => setEditingNote(note)} />
            ))}
          </Card>
        )}
      </div>

      <NoteForm
        key={editingNote === "new" ? "new" : editingNote ? editingNote.id : "closed"}
        open={editingNote !== null}
        onClose={() => setEditingNote(null)}
        initial={editingNote && editingNote !== "new" ? editingNote : undefined}
        onSave={(fields) =>
          editingNote !== "new" && editingNote ? updateNote(editingNote.id, fields) : addNote(fields)
        }
        onDelete={
          editingNote && editingNote !== "new"
            ? () => {
                deleteNote(editingNote.id)
                setEditingNote(null)
              }
            : undefined
        }
      />
    </div>
  )
}
