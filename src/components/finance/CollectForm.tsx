import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label } from "../ui/Input"
import { Select } from "../ui/Select"
import { DEFAULT_INCOME_CATEGORIES } from "../../lib/finance"
import { todayKey } from "../../lib/date"
import type { AccountWithBalance } from "../../lib/finance"
import type { PendingReceivable } from "../../types"

interface CollectFormProps {
  open: boolean
  onClose: () => void
  receivable: PendingReceivable | null
  accounts: AccountWithBalance[]
  onCollect: (fields: { amount: number; accountId: string; date: string; category: string }) => void | Promise<void>
}

export function CollectForm({ open, onClose, receivable, accounts, onCollect }: CollectFormProps) {
  const remaining = receivable ? receivable.agreedAmount - receivable.collectedAmount : 0
  const [amount, setAmount] = useState(remaining)
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "")
  const [date, setDate] = useState(todayKey())

  if (!receivable) return null
  const canSave = amount > 0 && !!accountId

  async function handleSave() {
    if (!canSave) return
    await onCollect({ amount: Number(amount), accountId, date, category: DEFAULT_INCOME_CATEGORIES[0] })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Registrar cobro: ${receivable.concept}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={!canSave}>
            Registrar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-text-muted">
          Pendiente: {remaining.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="collect-amount">Importe cobrado (€)</Label>
            <Input
              id="collect-amount"
              type="number"
              step="0.01"
              min={0}
              autoFocus
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="collect-date">Fecha</Label>
            <Input id="collect-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="collect-account">Cuenta donde entra</Label>
          <Select id="collect-account" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Modal>
  )
}
