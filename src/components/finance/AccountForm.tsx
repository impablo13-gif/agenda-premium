import { useState } from "react"
import { Modal } from "../ui/Modal"
import { Button } from "../ui/Button"
import { Input, Label } from "../ui/Input"
import { Select } from "../ui/Select"
import { toAccountBase, type AccountWithBalance } from "../../lib/finance"
import type { NewAccount } from "../../hooks/useFinance"
import type { AccountType, Liquidity } from "../../types"

interface AccountFormProps {
  open: boolean
  onClose: () => void
  onSave: (fields: NewAccount) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  initial?: AccountWithBalance
}

const TYPE_LABELS: Record<AccountType, string> = {
  banco: "Cuenta bancaria",
  broker: "Broker / fondos",
  cripto: "Criptomonedas",
  efectivo: "Efectivo",
  otro: "Otro",
}

const LIQUIDITY_LABELS: Record<Liquidity, string> = {
  liquido: "Líquido",
  invertido: "Invertido",
  "no-liquido": "No líquido",
}

export function AccountForm({ open, onClose, onSave, onDelete, initial }: AccountFormProps) {
  const [name, setName] = useState(initial?.name ?? "")
  const [institution, setInstitution] = useState(initial?.institution ?? "")
  const [type, setType] = useState<AccountType>(initial?.type ?? "banco")
  const [liquidity, setLiquidity] = useState<Liquidity>(initial?.liquidity ?? "liquido")
  const [balance, setBalance] = useState(initial?.balance ?? 0)
  const [contributed, setContributed] = useState(initial?.contributed ?? 0)
  const [purpose, setPurpose] = useState(initial?.purpose ?? "")

  const canSave = name.trim().length > 0

  async function handleSave() {
    if (!canSave) return
    const base = toAccountBase({ balance: Number(balance) || 0, contributed: Number(contributed) || 0 }, initial)
    await onSave({
      name: name.trim(),
      institution: institution.trim(),
      type,
      liquidity,
      currency: "EUR",
      purpose: purpose.trim(),
      ...base,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar cuenta" : "Nueva cuenta"}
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
          <Label htmlFor="account-name">Nombre</Label>
          <Input
            id="account-name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="p. ej. ABANCA"
          />
        </div>

        <div>
          <Label htmlFor="account-institution">Entidad (opcional)</Label>
          <Input id="account-institution" value={institution} onChange={(e) => setInstitution(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="account-type">Tipo</Label>
            <Select id="account-type" value={type} onChange={(e) => setType(e.target.value as AccountType)}>
              {Object.entries(TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="account-liquidity">Liquidez</Label>
            <Select
              id="account-liquidity"
              value={liquidity}
              onChange={(e) => setLiquidity(e.target.value as Liquidity)}
            >
              {Object.entries(LIQUIDITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="account-balance">Saldo actual</Label>
            <Input
              id="account-balance"
              type="number"
              step="0.01"
              value={balance}
              onChange={(e) => setBalance(Number(e.target.value))}
            />
          </div>
          {liquidity === "invertido" && (
            <div>
              <Label htmlFor="account-contributed">Aportado (coste)</Label>
              <Input
                id="account-contributed"
                type="number"
                step="0.01"
                value={contributed}
                onChange={(e) => setContributed(Number(e.target.value))}
              />
            </div>
          )}
        </div>
        {liquidity === "invertido" && (
          <p className="-mt-2 text-xs text-text-muted">
            El coste aportado sirve para calcular la rentabilidad real (saldo − aportado), no para el saldo en sí.
          </p>
        )}

        <div>
          <Label htmlFor="account-purpose">Para qué la usas (opcional)</Label>
          <Input id="account-purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}
