import type { ReactNode } from "react"
import { Card } from "../../components/ui/Card"

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm animate-rise-in">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <img src={`${import.meta.env.BASE_URL}pwa-64x64.png`} alt="" className="h-12 w-12 rounded-2xl shadow-soft" />
          <div>
            <h1 className="font-display text-2xl font-medium text-text">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-text-muted">{subtitle}</p>}
          </div>
        </div>
        <Card variant="hero">{children}</Card>
      </div>
    </div>
  )
}
