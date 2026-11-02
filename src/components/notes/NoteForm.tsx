import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { Checkbox } from "../ui/Checkbox"
import { NOTE_TYPE_LABEL } from "../../lib/notes"
import type { NewNote } from "../../hooks/useNotes"
import type { Note, NoteType } from "../../types"

interface NoteFormProps {
  open: boolean
  onClose: () => void
  onSave: (note: NewNote) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: Note
}

export function NoteForm({ open, onClose, onSave, onDelete, initial }: NoteFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [body, setBody] = useState(initial?.body ?? "")
  const [tagsText, setTagsText] = useState(initial?.tags.join(", ") ?? "")
  const [type, setType] = useState<NoteType>(initial?.type ?? "nota")
  const [pinned, setPinned] = useState(initial?.pinned ?? false)

  const canSave = title.trim().length > 0

  async function handleSave() {
    if (!canSave) return
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    await onSave({
      title: title.trim(),
      body: body.trim(),
      tags,
      type,
      pinned,
      archived: initial?.archived ?? false,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar nota" : "Nueva nota"}
      footer={
        <>
          {initial && onDelete && (
            <Button variant="danger" onClick={onDelete} className="mr-auto">
              Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={!canSave}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="note-title">Título</Label>
          <Input id="note-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="note-body">Contenido</Label>
          <Textarea id="note-body" rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="note-type">Tipo</Label>
            <Select id="note-type" value={type} onChange={(e) => setType(e.target.value as NoteType)}>
              {Object.entries(NOTE_TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="note-tags">Etiquetas (separadas por comas)</Label>
            <Input id="note-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="proyectos, ideas" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-text">
          <Checkbox size="sm" checked={pinned} onChange={() => setPinned((v) => !v)} />
          Fijar arriba
        </label>
      </div>
    </Modal>
  )
}
