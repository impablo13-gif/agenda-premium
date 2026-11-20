import { useMemo, useState } from "react"
import { Plus, Wallet } from "lucide-react"
import { AccountCard } from "../components/finance/AccountCard"
import { AccountForm } from "../components/finance/AccountForm"
import { TransactionItem } from "../components/finance/TransactionItem"
import { TransactionForm } from "../components/finance/TransactionForm"
import { ReceivableCard } from "../components/finance/ReceivableCard"
import { ReceivableForm } from "../components/finance/ReceivableForm"
import { CollectForm } from "../components/finance/CollectForm"
import { BudgetsCard } from "../components/finance/BudgetsCard"
import { EmptyState } from "../components/ui/EmptyState"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { MetricCard } from "../components/ui/MetricCard"
import { DonutChart } from "../components/charts/DonutChart"
import { useFinance } from "../hooks/useFinance"
import { useProfile } from "../hooks/useProfile"
import {
  accountsWithBalances,
  netWorthLiquid,
  netWorthInvested,
  netWorthLiquidPlusInvested,
  totalPending,
  monthResult,
  expensesInMonth,
  formatEUR,
  formatPct,
} from "../lib/finance"
import { todayKey } from "../lib/date"
import type { AccountWithBalance } from "../lib/finance"
import type { Account, PendingReceivable, Transaction } from "../types"

const EXPENSE_DONUT_COLORS = [
  "var(--color-cat-terracotta)",
  "var(--color-cat-blue)",
  "var(--color-cat-ochre)",
  "var(--color-cat-mauve)",
  "var(--color-cat-sage)",
  "var(--color-cat-slate)",
]

export function Finance() {
  const {
    accounts: rawAccounts,
    transactions,
    receivables,
    loading,
    addAccount,
    updateAccount,
    deleteAccount,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addReceivable,
    updateReceivable,
    deleteReceivable,
    registerCollection,
  } = useFinance()
  const { profile, updateProfileFields } = useProfile()

  const [editingAccount, setEditingAccount] = useState<AccountWithBalance | "new" | null>(null)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | "new" | null>(null)
  const [editingReceivable, setEditingReceivable] = useState<PendingReceivable | "new" | null>(null)
  const [collecting, setCollecting] = useState<PendingReceivable | null>(null)

  const accounts = useMemo(() => accountsWithBalances(rawAccounts, transactions), [rawAccounts, transactions])
  const month = todayKey().slice(0, 7)
  const result = useMemo(() => monthResult(transactions, month), [transactions, month])
  const expenseBreakdown = useMemo(() => expensesInMonth(transactions, month).byCategory, [transactions, month])
  const accountName = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? "—"

  const liquid = netWorthLiquid(accounts)
  const invested = netWorthInvested(accounts)
  const netWorth = netWorthLiquidPlusInvested(accounts)
  const pending = totalPending(receivables)

  async function handleSaveAccount(fields: Omit<Account, "id" | "order" | "updatedAt">) {
    if (editingAccount && editingAccount !== "new") await updateAccount(editingAccount.id, fields)
    else await addAccount(fields)
  }

  function handleSetBudget(category: string, amount: number) {
    const next = { ...(profile?.budgets ?? {}) }
    if (amount > 0) next[category] = amount
    else delete next[category]
    updateProfileFields({ budgets: next })
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in pb-12">
      <div className="px-4 py-4 sm:px-6">
        <h1 className="font-display text-xl font-medium text-text sm:text-2xl">Finanzas</h1>
      </div>

      <div className="px-4 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
          <MetricCard label="Patrimonio neto" value={formatEUR(netWorth)} icon={Wallet} module="finance" />
          <MetricCard label="Líquido" value={formatEUR(liquid)} />
          <MetricCard label="Invertido" value={formatEUR(invested)} />
        </div>

        {pending > 0 && (
          <div className="mb-6">
            <MetricCard label="Pendiente de cobro" value={formatEUR(pending)} />
          </div>
        )}

        <Card variant="default" className="mb-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Este mes</h2>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Ingresos</span>
            <span className="font-medium text-success">+{formatEUR(result.income)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Gastos</span>
            <span className="font-medium text-danger">−{formatEUR(result.expenses)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-border pt-1.5 text-sm">
            <span className="font-medium text-text">Ahorro</span>
            <span className="font-semibold text-text">
              {formatEUR(result.savings)}
              {result.savingsRate !== null && (
                <span className="ml-1 font-normal text-text-muted">({formatPct(result.savingsRate)})</span>
              )}
            </span>
          </div>
        </Card>

        {expenseBreakdown.length > 0 && (
          <Card variant="hero" className="mb-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Gastos por categoría (este mes)
            </h2>
            <div className="flex items-center gap-5">
              <DonutChart
                segments={expenseBreakdown.map((c, i) => ({
                  label: c.category,
                  value: c.total,
                  color: EXPENSE_DONUT_COLORS[i % EXPENSE_DONUT_COLORS.length],
                }))}
                centerLabel={formatEUR(result.expenses)}
                centerSublabel="total"
                size={112}
                strokeWidth={14}
              />
              <div className="flex flex-1 flex-col gap-2">
                {expenseBreakdown.map((c, i) => {
                  const pct = result.expenses > 0 ? Math.round((c.total / result.expenses) * 100) : 0
                  return (
                    <div key={c.category} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 capitalize text-text">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: EXPENSE_DONUT_COLORS[i % EXPENSE_DONUT_COLORS.length] }}
                        />
                        {c.category}
                      </span>
                      <span className="font-numeric text-text-muted">
                        {formatEUR(c.total)} <span className="text-xs">({pct}%)</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </Card>
        )}

        {profile && (
          <BudgetsCard budgets={profile.budgets} byCategory={expenseBreakdown} onSetBudget={handleSetBudget} />
        )}

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Cuentas</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingAccount("new")}>
              <Plus size={14} />
              Cuenta
            </Button>
          </div>
          {!loading && accounts.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="Sin cuentas todavía"
              description="Añade tu primera cuenta para empezar a registrar movimientos."
            />
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {accounts.map((a) => (
                <AccountCard key={a.id} account={a} onClick={() => setEditingAccount(a)} />
              ))}
            </Card>
          )}
        </section>

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Movimientos recientes</h2>
            {accounts.length > 0 && (
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingTransaction("new")}>
                <Plus size={14} />
                Movimiento
              </Button>
            )}
          </div>
          {transactions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
              {accounts.length === 0 ? "Crea una cuenta primero." : "Sin movimientos todavía."}
            </p>
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {transactions.slice(0, 15).map((t) => (
                <TransactionItem
                  key={t.id}
                  transaction={t}
                  accountName={accountName}
                  onClick={() => setEditingTransaction(t)}
                />
              ))}
            </Card>
          )}
        </section>

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Pendiente de cobro</h2>
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingReceivable("new")}>
              <Plus size={14} />
              Nuevo
            </Button>
          </div>
          {receivables.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-text-muted">
              Nada pendiente de cobro.
            </p>
          ) : (
            <Card variant="default" className="divide-y divide-border p-0">
              {receivables.map((r) => (
                <ReceivableCard
                  key={r.id}
                  receivable={r}
                  onClick={() => setEditingReceivable(r)}
                  onCollect={() => setCollecting(r)}
                />
              ))}
            </Card>
          )}
        </section>
      </div>

      <AccountForm
        key={editingAccount === "new" ? "new" : editingAccount ? editingAccount.id : "closed"}
        open={editingAccount !== null}
        onClose={() => setEditingAccount(null)}
        initial={editingAccount && editingAccount !== "new" ? editingAccount : undefined}
        onSave={handleSaveAccount}
        onDelete={
          editingAccount && editingAccount !== "new"
            ? () => {
                deleteAccount(editingAccount.id)
                setEditingAccount(null)
              }
            : undefined
        }
      />

      <TransactionForm
        key={editingTransaction === "new" ? "new" : editingTransaction ? editingTransaction.id : "closed"}
        open={editingTransaction !== null}
        onClose={() => setEditingTransaction(null)}
        initial={editingTransaction && editingTransaction !== "new" ? editingTransaction : undefined}
        accounts={accounts}
        onSave={(fields) =>
          editingTransaction !== "new" && editingTransaction
            ? updateTransaction(editingTransaction.id, fields)
            : addTransaction(fields)
        }
        onDelete={
          editingTransaction && editingTransaction !== "new"
            ? () => {
                deleteTransaction(editingTransaction.id)
                setEditingTransaction(null)
              }
            : undefined
        }
      />

      <ReceivableForm
        key={editingReceivable === "new" ? "new" : editingReceivable ? editingReceivable.id : "closed"}
        open={editingReceivable !== null}
        onClose={() => setEditingReceivable(null)}
        initial={editingReceivable && editingReceivable !== "new" ? editingReceivable : undefined}
        onSave={(fields) =>
          editingReceivable !== "new" && editingReceivable
            ? updateReceivable(editingReceivable.id, fields)
            : addReceivable(fields)
        }
        onDelete={
          editingReceivable && editingReceivable !== "new"
            ? () => {
                deleteReceivable(editingReceivable.id)
                setEditingReceivable(null)
              }
            : undefined
        }
      />

      <CollectForm
        key={collecting?.id ?? "closed"}
        open={collecting !== null}
        onClose={() => setCollecting(null)}
        receivable={collecting}
        accounts={accounts}
        onCollect={(fields) => {
          if (collecting) registerCollection(collecting, fields)
        }}
      />
    </div>
  )
}
