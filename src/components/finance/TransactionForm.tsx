import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label, Textarea } from "../ui/Input"
import { Select } from "../ui/Select"
import { Checkbox } from "../ui/Checkbox"
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from "../../lib/finance"
import { todayKey } from "../../lib/date"
import type { AccountWithBalance } from "../../lib/finance"
import type { NewTransaction } from "../../hooks/useFinance"
import type { Transaction, TransactionType } from "../../types"

interface TransactionFormProps {
  open: boolean
  onClose: () => void
  onSave: (fields: NewTransaction) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: Transaction
  accounts: AccountWithBalance[]
  defaultType?: TransactionType
}

export function TransactionForm({
  open,
  onClose,
  onSave,
  onDelete,
  initial,
  accounts,
  defaultType = "expense",
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType)
  const [amount, setAmount] = useState(initial?.amount ?? 0)
  const [date, setDate] = useState(initial?.date ?? todayKey())
  const categories = type === "income" ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES
  const [category, setCategory] = useState(initial?.category ?? categories[0])
  const [accountId, setAccountId] = useState(initial?.accountId ?? accounts[0]?.id ?? "")
  const [fromAccountId, setFromAccountId] = useState(initial?.fromAccountId ?? accounts[0]?.id ?? "")
  const [toAccountId, setToAccountId] = useState(initial?.toAccountId ?? accounts[1]?.id ?? accounts[0]?.id ?? "")
  const [recurring, setRecurring] = useState(initial?.recurring ?? false)
  const [notes, setNotes] = useState(initial?.notes ?? "")

  function switchType(next: TransactionType) {
    setType(next)
    if (next !== "transfer") {
      const list = next === "income" ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES
      setCategory(list[0])
    }
  }

  const canSave =
    amount > 0 &&
    (type === "transfer" ? fromAccountId && toAccountId && fromAccountId !== toAccountId : !!accountId)

  async function handleSave() {
    if (!canSave) return
    await onSave({
      type,
      amount: Number(amount),
      date,
      category: type === "transfer" ? null : category,
      accountId: type === "transfer" ? null : accountId,
      fromAccountId: type === "transfer" ? fromAccountId : null,
      toAccountId: type === "transfer" ? toAccountId : null,
      recurring,
      notes: notes.trim(),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar movimiento" : "Nuevo movimiento"}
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
        {!initial && (
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["expense", "Gasto"],
                ["income", "Ingreso"],
                ["transfer", "Transferencia"],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={
                  "rounded-lg px-2 py-2 text-xs font-medium transition-colors " +
                  (type === t ? "bg-accent text-white" : "bg-surface-hover text-text-muted hover:text-text")
                }
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="tx-amount">Importe (€)</Label>
            <Input
              id="tx-amount"
              type="number"
              step="0.01"
              min={0}
              autoFocus
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="tx-date">Fecha</Label>
            <Input id="tx-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        {type === "transfer" ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="tx-from">Desde</Label>
              <Select id="tx-from" value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="tx-to">Hacia</Label>
              <Select id="tx-to" value={toAccountId} onChange={(e) => setToAccountId(e.target.value)}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="tx-category">Categoría</Label>
              <Select id="tx-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="tx-account">Cuenta</Label>
              <Select id="tx-account" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        )}

        {type !== "transfer" && (
          <label className="flex items-center gap-2 text-sm font-medium text-text">
            <Checkbox size="sm" checked={recurring} onChange={() => setRecurring((v) => !v)} />
            Es recurrente (informativo, no se repite solo)
          </label>
        )}

        <div>
          <Label htmlFor="tx-notes">Notas (opcional)</Label>
          <Textarea id="tx-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}
