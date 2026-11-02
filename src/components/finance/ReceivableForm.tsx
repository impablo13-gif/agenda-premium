import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import type { NewReceivable } from "../../hooks/useFinance"
import type { PendingReceivable } from "../../types"

interface ReceivableFormProps {
  open: boolean
  onClose: () => void
  onSave: (fields: NewReceivable) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: PendingReceivable
}

export function ReceivableForm({ open, onClose, onSave, onDelete, initial }: ReceivableFormProps) {
  const [concept, setConcept] = useState(initial?.concept ?? "")
  const [agreedAmount, setAgreedAmount] = useState(initial?.agreedAmount ?? 0)
  const [period, setPeriod] = useState(initial?.period ?? "")
  const [expectedDate, setExpectedDate] = useState(initial?.expectedDate ?? "")
  const [notes, setNotes] = useState(initial?.notes ?? "")

  const canSave = concept.trim().length > 0 && agreedAmount > 0

  async function handleSave() {
    if (!canSave) return
    await onSave({
      concept: concept.trim(),
      agreedAmount: Number(agreedAmount),
      period: period.trim(),
      expectedDate: expectedDate || null,
      actualDate: initial?.actualDate ?? null,
      notes: notes.trim(),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar pendiente de cobro" : "Nuevo pendiente de cobro"}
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
          <Label htmlFor="rec-concept">Concepto</Label>
          <Input
            id="rec-concept"
            autoFocus
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="p. ej. Atrasos del club"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="rec-amount">Importe acordado (€)</Label>
            <Input
              id="rec-amount"
              type="number"
              step="0.01"
              min={0}
              value={agreedAmount}
              onChange={(e) => setAgreedAmount(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="rec-expected">Fecha prevista (opcional)</Label>
            <Input
              id="rec-expected"
              type="date"
              value={expectedDate ?? ""}
              onChange={(e) => setExpectedDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="rec-period">Periodo (opcional)</Label>
          <Input
            id="rec-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="p. ej. abril–mayo 2026"
          />
        </div>

        <div>
          <Label htmlFor="rec-notes">Notas (opcional)</Label>
          <Textarea id="rec-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}
