import clsx from "clsx"
import { ArrowDownCircle, ArrowLeftRight, ArrowUpCircle } from "lucide-react"
import { formatEUR } from "../../lib/finance"
import { formatHuman, fromDateKey } from "../../lib/date"
import type { Transaction } from "../../types"

interface TransactionItemProps {
  transaction: Transaction
  accountName: (id: string | null) => string
  onClick: () => void
}

export function TransactionItem({ transaction, accountName, onClick }: TransactionItemProps) {
  const isIncome = transaction.type === "income"
  const isTransfer = transaction.type === "transfer"
  const Icon = isTransfer ? ArrowLeftRight : isIncome ? ArrowDownCircle : ArrowUpCircle

  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-hover"
    >
      <Icon
        size={18}
        strokeWidth={1.75}
        className={clsx(isTransfer ? "text-text-muted" : isIncome ? "text-success" : "text-danger")}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-text">
          {isTransfer
            ? `${accountName(transaction.fromAccountId)} → ${accountName(transaction.toAccountId)}`
            : (transaction.category ?? "Sin categoría")}
        </p>
        <p className="text-xs text-text-muted">
          {formatHuman(fromDateKey(transaction.date), "d MMM")}
          {!isTransfer && ` · ${accountName(transaction.accountId)}`}
        </p>
      </div>
      <span
        className={clsx(
          "shrink-0 text-sm font-semibold",
          isTransfer ? "text-text" : isIncome ? "text-success" : "text-danger",
        )}
      >
        {isTransfer ? "" : isIncome ? "+" : "−"}
        {formatEUR(transaction.amount)}
      </span>
    </button>
  )
}
