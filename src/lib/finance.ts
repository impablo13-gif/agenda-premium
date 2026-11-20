import type { Account, PendingReceivable, Transaction } from "../types"

export const DEFAULT_EXPENSE_CATEGORIES = [
  "alimentación",
  "transporte",
  "ocio",
  "vivienda",
  "formación",
  "salud",
  "deporte",
  "tecnología",
  "suscripciones",
  "ropa",
  "regalos",
  "viajes",
  "otros",
]

export const DEFAULT_INCOME_CATEGORIES = [
  "trabajo",
  "ayuda familiar",
  "ingreso extraordinario",
  "reembolso",
  "rentabilidad",
  "otros",
]

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function formatEUR(value: number, { signed = false }: { signed?: boolean } = {}): string {
  const sign = signed && value > 0 ? "+" : ""
  return sign + value.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2 })
}

export function formatPct(value: number, { signed = false }: { signed?: boolean } = {}): string {
  const sign = signed && value > 0 ? "+" : ""
  return sign + value.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + "%"
}

export interface AccountWithBalance extends Account {
  balance: number
  contributed: number
}

/**
 * Derives each account's real balance/contributed-amount from its baseline
 * plus every transaction that touched it — never stored, always computed,
 * so edits/deletes to a transaction can never desync an account (ported
 * from Haven's storage.js `derivar`/`efectos`).
 */
export function accountsWithBalances(accounts: Account[], transactions: Transaction[]): AccountWithBalance[] {
  const balanceDelta: Record<string, number> = {}
  const contributedDelta: Record<string, number> = {}
  const accountById = Object.fromEntries(accounts.map((a) => [a.id, a]))
  const add = (obj: Record<string, number>, id: string | null, v: number) => {
    if (id) obj[id] = (obj[id] || 0) + v
  }

  for (const t of transactions) {
    if (t.type === "income") add(balanceDelta, t.accountId, t.amount)
    else if (t.type === "expense") add(balanceDelta, t.accountId, -t.amount)
    else if (t.type === "transfer") {
      add(balanceDelta, t.fromAccountId, -t.amount)
      add(balanceDelta, t.toAccountId, t.amount)
      if (t.toAccountId && accountById[t.toAccountId]?.liquidity === "invertido") {
        add(contributedDelta, t.toAccountId, t.amount)
      }
    }
  }

  return accounts.map((a) => ({
    ...a,
    balance: round2(a.balanceBase + (balanceDelta[a.id] || 0)),
    contributed: round2(a.contributedBase + (contributedDelta[a.id] || 0)),
  }))
}

/**
 * Converts a displayed balance/contributed value (what the account edit form
 * shows) back into the stored baseline, by subtracting the effect that
 * existing transactions already contribute — so editing the displayed
 * number doesn't fight with what the transactions already imply.
 */
export function toAccountBase(
  displayed: { balance: number; contributed: number },
  current?: AccountWithBalance,
): { balanceBase: number; contributedBase: number } {
  if (!current) return { balanceBase: round2(displayed.balance), contributedBase: round2(displayed.contributed) }
  const balanceDelta = round2(current.balance - current.balanceBase)
  const contributedDelta = round2(current.contributed - current.contributedBase)
  return {
    balanceBase: round2(displayed.balance - balanceDelta),
    contributedBase: round2(displayed.contributed - contributedDelta),
  }
}

export function netWorthLiquid(accounts: AccountWithBalance[]): number {
  return round2(accounts.filter((a) => a.liquidity === "liquido").reduce((s, a) => s + a.balance, 0))
}
export function netWorthInvested(accounts: AccountWithBalance[]): number {
  return round2(accounts.filter((a) => a.liquidity === "invertido").reduce((s, a) => s + a.balance, 0))
}
export function netWorthIlliquid(accounts: AccountWithBalance[]): number {
  return round2(accounts.filter((a) => a.liquidity === "no-liquido").reduce((s, a) => s + a.balance, 0))
}
export function netWorthLiquidPlusInvested(accounts: AccountWithBalance[]): number {
  return round2(netWorthLiquid(accounts) + netWorthInvested(accounts))
}

/** Sum of amounts not yet collected — never counted as spendable liquidity. */
export function totalPending(receivables: PendingReceivable[]): number {
  return round2(
    receivables
      .filter((r) => r.status !== "cobrado")
      .reduce((s, r) => s + (r.agreedAmount - r.collectedAmount), 0),
  )
}

export function distribution(accounts: AccountWithBalance[]): { id: string; name: string; liquidity: string; balance: number; pct: number }[] {
  const base = netWorthLiquidPlusInvested(accounts)
  return accounts
    .filter((a) => a.liquidity !== "no-liquido")
    .map((a) => ({
      id: a.id,
      name: a.name,
      liquidity: a.liquidity,
      balance: a.balance,
      pct: base > 0 ? round2((a.balance / base) * 100) : 0,
    }))
    .sort((a, b) => b.balance - a.balance)
}

function transactionsInMonth(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter((t) => t.date.slice(0, 7) === month)
}

export interface CategoryTotal {
  category: string
  total: number
}

function byCategory(items: Transaction[]): CategoryTotal[] {
  const totals: Record<string, number> = {}
  for (const t of items) {
    const key = t.category ?? "otros"
    totals[key] = round2((totals[key] || 0) + t.amount)
  }
  return Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}

export function incomeInMonth(transactions: Transaction[], month: string) {
  const items = transactionsInMonth(transactions, month).filter((t) => t.type === "income")
  return { items, total: round2(items.reduce((s, t) => s + t.amount, 0)), byCategory: byCategory(items) }
}

export function expensesInMonth(transactions: Transaction[], month: string) {
  const items = transactionsInMonth(transactions, month).filter((t) => t.type === "expense")
  return { items, total: round2(items.reduce((s, t) => s + t.amount, 0)), byCategory: byCategory(items) }
}

export interface BudgetProgress {
  category: string
  spent: number
  budget: number
  pct: number
  overBudget: boolean
}

/** Progress of each budgeted category against what's actually been spent this month. Categories without a budget set (or budget 0) are left out. */
export function budgetProgress(byCategory: CategoryTotal[], budgets: Record<string, number>): BudgetProgress[] {
  const spentByCategory = Object.fromEntries(byCategory.map((c) => [c.category, c.total]))
  return Object.entries(budgets)
    .filter(([, budget]) => budget > 0)
    .map(([category, budget]) => {
      const spent = spentByCategory[category] ?? 0
      return { category, spent, budget, pct: round2((spent / budget) * 100), overBudget: spent > budget }
    })
    .sort((a, b) => b.pct - a.pct)
}

export function monthResult(transactions: Transaction[], month: string) {
  const income = incomeInMonth(transactions, month).total
  const expenses = expensesInMonth(transactions, month).total
  const savings = round2(income - expenses)
  const savingsRate = income > 0 ? round2((savings / income) * 100) : null
  return { income, expenses, savings, savingsRate }
}
