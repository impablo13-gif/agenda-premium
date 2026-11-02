interface StatCardProps {
  label: string
  value: string
  detail?: string
  /** 0-100, omit to render without a progress bar. */
  pct?: number | null
}

export function StatCard({ label, value, detail, pct }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-medium text-text">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-text-muted">{detail}</p>}
      {pct != null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-hover">
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
        </div>
      )}
    </div>
  )
}
