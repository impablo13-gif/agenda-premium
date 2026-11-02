import { Pin } from "lucide-react"
import { NOTE_TYPE_LABEL } from "../../lib/notes"
import type { Note } from "../../types"

interface NoteCardProps {
  note: Note
  onClick: () => void
}

export function NoteCard({ note, onClick }: NoteCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full flex-col items-start gap-1 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <div className="flex w-full items-center gap-1.5">
        {note.pinned && <Pin size={12} className="shrink-0 text-accent" />}
        <p className="truncate text-sm font-medium text-text">{note.title}</p>
      </div>
      {note.body && <p className="line-clamp-2 text-xs text-text-muted">{note.body}</p>}
      <div className="flex flex-wrap items-center gap-1.5">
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
