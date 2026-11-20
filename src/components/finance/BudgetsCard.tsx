import clsx from "clsx"
import { Card } from "../ui/Card"
import { Input } from "../ui/Input"
import { DEFAULT_EXPENSE_CATEGORIES, budgetProgress, formatEUR } from "../../lib/finance"
import type { CategoryTotal } from "../../lib/finance"

interface BudgetsCardProps {
  budgets: Record<string, number>
  byCategory: CategoryTotal[]
  onSetBudget: (category: string, amount: number) => void
}

export function BudgetsCard({ budgets, byCategory, onSetBudget }: BudgetsCardProps) {
  const progress = budgetProgress(byCategory, budgets)

  return (
    <Card variant="default" className="mb-6">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Presupuestos del mes</h2>

      {progress.length === 0 ? (
        <p className="text-sm text-text-muted">Aún no has puesto presupuesto a ninguna categoría.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {progress.map((p) => (
            <div key={p.category}>
              <div className="flex items-center justify-between text-sm">
                <span className="capitalize text-text">{p.category}</span>
                <span className={clsx("font-numeric text-xs", p.overBudget ? "text-danger" : "text-text-muted")}>
                  {formatEUR(p.spent)} / {formatEUR(p.budget)}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-hover">
                <div
                  className={clsx("h-full rounded-full", p.overBudget ? "bg-danger" : "bg-mod-finance")}
                  style={{ width: `${Math.min(100, p.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-medium text-accent">Editar presupuestos</summary>
        <div className="mt-2 flex flex-col gap-2">
          {DEFAULT_EXPENSE_CATEGORIES.map((cat) => (
            <div key={cat} className="flex items-center justify-between gap-2">
              <span className="text-sm capitalize text-text-muted">{cat}</span>
              <Input
                type="number"
                min={0}
                step="5"
                value={budgets[cat] ?? ""}
                onChange={(e) => onSetBudget(cat, e.target.value ? Number(e.target.value) : 0)}
                placeholder="€/mes"
                className="h-8 w-24 px-2 text-sm"
              />
            </div>
          ))}
        </div>
      </details>
    </Card>
  )
}
