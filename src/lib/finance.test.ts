import { describe, it, expect } from "vitest"
import {
  accountsWithBalances,
  netWorthLiquid,
  netWorthInvested,
  netWorthLiquidPlusInvested,
  totalPending,
  incomeInMonth,
  expensesInMonth,
  monthResult,
  toAccountBase,
  budgetProgress,
} from "./finance"
import type { Account, PendingReceivable, Transaction } from "../types"

function makeAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: "a1",
    name: "ABANCA",
    institution: "ABANCA",
    type: "banco",
    liquidity: "liquido",
    currency: "EUR",
    balanceBase: 100,
    contributedBase: 0,
    purpose: "",
    order: 0,
    updatedAt: Date.now(),
    ...overrides,
  }
}

function makeTx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "t1",
    type: "expense",
    amount: 10,
    date: "2026-01-05",
    category: "ocio",
    accountId: "a1",
    fromAccountId: null,
    toAccountId: null,
    recurring: false,
    notes: "",
    pendingReceivableId: null,
    createdAt: Date.now(),
    ...overrides,
  }
}

describe("accountsWithBalances", () => {
  it("derives balance from baseline + income/expense effects", () => {
    const accounts = [makeAccount({ id: "a1", balanceBase: 100 })]
    const txs = [
      makeTx({ id: "t1", type: "income", amount: 50, accountId: "a1" }),
      makeTx({ id: "t2", type: "expense", amount: 20, accountId: "a1" }),
    ]
    const result = accountsWithBalances(accounts, txs)
    expect(result[0].balance).toBe(130)
  })

  it("a transfer moves balance between accounts without touching net worth", () => {
    const accounts = [
      makeAccount({ id: "a1", balanceBase: 100, liquidity: "liquido" }),
      makeAccount({ id: "a2", balanceBase: 0, liquidity: "invertido" }),
    ]
    const txs = [makeTx({ id: "t1", type: "transfer", amount: 40, fromAccountId: "a1", toAccountId: "a2" })]
    const result = accountsWithBalances(accounts, txs)
    expect(result.find((a) => a.id === "a1")?.balance).toBe(60)
    expect(result.find((a) => a.id === "a2")?.balance).toBe(40)
  })

  it("a transfer into an invested account also grows its contributed cost basis", () => {
    const accounts = [
      makeAccount({ id: "a1", balanceBase: 100, liquidity: "liquido" }),
      makeAccount({ id: "a2", balanceBase: 0, contributedBase: 0, liquidity: "invertido" }),
    ]
    const txs = [makeTx({ id: "t1", type: "transfer", amount: 40, fromAccountId: "a1", toAccountId: "a2" })]
    const result = accountsWithBalances(accounts, txs)
    expect(result.find((a) => a.id === "a2")?.contributed).toBe(40)
  })

  it("editing (re-deriving from) a changed transaction list never desyncs the balance", () => {
    const accounts = [makeAccount({ id: "a1", balanceBase: 100 })]
    const before = accountsWithBalances(accounts, [makeTx({ amount: 30, type: "expense" })])
    const after = accountsWithBalances(accounts, [makeTx({ amount: 10, type: "expense" })])
    expect(before[0].balance).toBe(70)
    expect(after[0].balance).toBe(90)
  })
})

describe("net worth", () => {
  it("splits liquid vs invested and sums them for liquid+invested", () => {
    const accounts = accountsWithBalances(
      [
        makeAccount({ id: "a1", liquidity: "liquido", balanceBase: 100 }),
        makeAccount({ id: "a2", liquidity: "invertido", balanceBase: 200 }),
        makeAccount({ id: "a3", liquidity: "no-liquido", balanceBase: 50 }),
      ],
      [],
    )
    expect(netWorthLiquid(accounts)).toBe(100)
    expect(netWorthInvested(accounts)).toBe(200)
    expect(netWorthLiquidPlusInvested(accounts)).toBe(300)
  })
})

describe("toAccountBase", () => {
  it("a new account's displayed balance becomes the baseline directly", () => {
    expect(toAccountBase({ balance: 500, contributed: 0 })).toEqual({ balanceBase: 500, contributedBase: 0 })
  })

  it("editing an existing account's displayed balance keeps transaction effects intact", () => {
    const [current] = accountsWithBalances(
      [makeAccount({ id: "a1", balanceBase: 100 })],
      [makeTx({ type: "income", amount: 30, accountId: "a1" })],
    )
    // Account shows 130 (100 base + 30 from the transaction). User corrects it to 200.
    expect(toAccountBase({ balance: 200, contributed: 0 }, current)).toEqual({
      balanceBase: 170,
      contributedBase: 0,
    })
  })
})

describe("totalPending", () => {
  it("counts the unpaid remainder of non-collected receivables, excludes fully collected ones", () => {
    const receivables: PendingReceivable[] = [
      {
        id: "r1",
        concept: "Atrasos",
        agreedAmount: 1500,
        collectedAmount: 500,
        period: "",
        expectedDate: null,
        actualDate: null,
        status: "parcial",
        notes: "",
        order: 0,
        createdAt: 0,
      },
      {
        id: "r2",
        concept: "Ya cobrado",
        agreedAmount: 100,
        collectedAmount: 100,
        period: "",
        expectedDate: null,
        actualDate: null,
        status: "cobrado",
        notes: "",
        order: 1,
        createdAt: 0,
      },
    ]
    expect(totalPending(receivables)).toBe(1000)
  })
})

describe("monthly aggregation", () => {
  const txs = [
    makeTx({ id: "t1", type: "income", amount: 500, date: "2026-01-10", category: "trabajo" }),
    makeTx({ id: "t2", type: "expense", amount: 100, date: "2026-01-12", category: "alimentación" }),
    makeTx({ id: "t3", type: "expense", amount: 50, date: "2026-01-20", category: "alimentación" }),
    makeTx({ id: "t4", type: "expense", amount: 999, date: "2026-02-01", category: "ocio" }), // different month
  ]

  it("incomeInMonth / expensesInMonth filter by month and group by category", () => {
    expect(incomeInMonth(txs, "2026-01").total).toBe(500)
    const expenses = expensesInMonth(txs, "2026-01")
    expect(expenses.total).toBe(150)
    expect(expenses.byCategory).toEqual([{ category: "alimentación", total: 150 }])
  })

  it("monthResult computes savings and savings rate", () => {
    const result = monthResult(txs, "2026-01")
    expect(result).toEqual({ income: 500, expenses: 150, savings: 350, savingsRate: 70 })
  })

  it("savingsRate is null when there was no income", () => {
    expect(monthResult(txs, "2026-03").savingsRate).toBeNull()
  })
})

describe("budgetProgress", () => {
  const byCategory = [
    { category: "alimentación", total: 150 },
    { category: "ocio", total: 20 },
  ]

  it("only includes categories with a budget greater than 0, sorted by how close to/over budget", () => {
    const result = budgetProgress(byCategory, { alimentación: 100, ocio: 100, transporte: 0 })
    expect(result).toEqual([
      { category: "alimentación", spent: 150, budget: 100, pct: 150, overBudget: true },
      { category: "ocio", spent: 20, budget: 100, pct: 20, overBudget: false },
    ])
  })

  it("treats a budgeted category with no spending yet as 0% spent", () => {
    const result = budgetProgress(byCategory, { vivienda: 500 })
    expect(result).toEqual([{ category: "vivienda", spent: 0, budget: 500, pct: 0, overBudget: false }])
  })

  it("returns nothing when there are no budgets set", () => {
    expect(budgetProgress(byCategory, {})).toEqual([])
  })
})
