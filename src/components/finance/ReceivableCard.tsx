import clsx from "clsx"
import { formatEUR } from "../../lib/finance"
import { Button } from "../ui/Button"
import type { PendingReceivable, ReceivableStatus } from "../../types"

const STATUS_LABEL: Record<ReceivableStatus, string> = {
  pendiente: "Pendiente",
  parcial: "Parcial",
  cobrado: "Cobrado",
  retrasado: "Retrasado",
  reclamado: "Reclamado",
}

const STATUS_CLASS: Record<ReceivableStatus, string> = {
  pendiente: "text-text-muted bg-surface-hover",
  parcial: "text-cat-ochre bg-[color-mix(in_srgb,var(--color-cat-ochre)_15%,transparent)]",
  cobrado: "text-success bg-success/10",
  retrasado: "text-danger bg-danger-soft",
  reclamado: "text-danger bg-danger-soft",
}

interface ReceivableCardProps {
  receivable: PendingReceivable
  onClick: () => void
  onCollect: () => void
}

export function ReceivableCard({ receivable, onClick, onCollect }: ReceivableCardProps) {
  const remaining = receivable.agreedAmount - receivable.collectedAmount
  const isSettled = receivable.status === "cobrado"

  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-hover">
      <button onClick={onClick} className="min-w-0 flex-1 text-left">
        <p className="truncate text-sm text-text">{receivable.concept}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">
          <span className={clsx("rounded-full px-2 py-0.5 font-medium", STATUS_CLASS[receivable.status])}>
            {STATUS_LABEL[receivable.status]}
          </span>
          {receivable.period && <span>{receivable.period}</span>}
        </div>
      </button>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-text">{formatEUR(remaining)}</p>
        <p className="text-xs text-text-muted">de {formatEUR(receivable.agreedAmount)}</p>
      </div>
      {!isSettled && (
        <Button variant="secondary" size="sm" onClick={onCollect}>
          Cobrar
        </Button>
      )}
    </div>
  )
}
