import { Bookmark, GitBranch, Lightbulb, MoreHorizontal, Pin, StickyNote, type LucideIcon } from "lucide-react"
import { NOTE_TYPE_LABEL } from "../../lib/notes"
import { moduleSoftBgStyle, moduleTextClass } from "../../lib/moduleAccent"
import type { Note, NoteType } from "../../types"

const NOTE_TYPE_ICON: Record<NoteType, LucideIcon> = {
  nota: StickyNote,
  idea: Lightbulb,
  decision: GitBranch,
  referencia: Bookmark,
  otro: MoreHorizontal,
}

interface NoteCardProps {
  note: Note
  onClick: () => void
}

export function NoteCard({ note, onClick }: NoteCardProps) {
  const Icon = NOTE_TYPE_ICON[note.type]

  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 flex w-full break-inside-avoid flex-col gap-2 rounded-2xl border border-border bg-surface p-4 text-left shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${moduleTextClass.notes}`}
          style={moduleSoftBgStyle("notes")}
        >
          <Icon size={15} strokeWidth={1.75} />
        </span>
        {note.pinned && <Pin size={14} className="mt-1.5 shrink-0 text-accent" />}
      </div>

      <div>
        <p className="line-clamp-2 text-sm font-medium text-text">{note.title || "Sin título"}</p>
        {note.body && <p className="mt-1 line-clamp-4 text-xs text-text-muted">{note.body}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[11px] text-text-muted">
          {NOTE_TYPE_LABEL[note.type]}
        </span>
        {note.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] text-accent">
            #{tag}
          </span>
        ))}
      </div>
    </button>
  )
}
