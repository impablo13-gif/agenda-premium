import clsx from "clsx"
import { Banknote, Bitcoin, Landmark, LineChart, Wallet } from "lucide-react"
import { formatEUR } from "../../lib/finance"
import type { AccountWithBalance } from "../../lib/finance"
import type { AccountType } from "../../types"

const TYPE_ICON: Record<AccountType, typeof Banknote> = {
  banco: Landmark,
  broker: LineChart,
  cripto: Bitcoin,
  efectivo: Banknote,
  otro: Wallet,
}

const LIQUIDITY_LABEL: Record<AccountWithBalance["liquidity"], string> = {
  liquido: "Líquido",
  invertido: "Invertido",
  "no-liquido": "No líquido",
}

interface AccountCardProps {
  account: AccountWithBalance
  onClick: () => void
}

export function AccountCard({ account, onClick }: AccountCardProps) {
  const Icon = TYPE_ICON[account.type]
  const gain = account.liquidity === "invertido" ? account.balance - account.contributed : null

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text">{account.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">
          <span>{LIQUIDITY_LABEL[account.liquidity]}</span>
          {gain !== null && (
            <span className={clsx(gain >= 0 ? "text-success" : "text-danger")}>
              {gain >= 0 ? "+" : ""}
              {formatEUR(gain)}
            </span>
          )}
        </div>
      </div>
      <span className="shrink-0 text-sm font-semibold text-text">{formatEUR(account.balance)}</span>
    </button>
  )
}
