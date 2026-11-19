import { type HTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

type Variant = "default" | "hero" | "flat"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant
  interactive?: boolean
}

const variantClasses: Record<Variant, string> = {
  default: "rounded-2xl border border-border bg-surface shadow-soft p-4",
  hero: "rounded-[28px] border border-border bg-surface shadow-raised p-6",
  flat: "rounded-2xl bg-surface-hover p-4",
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(
        variantClasses[variant],
        interactive && "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-raised",
        className,
      )}
      {...props}
    />
  ),
)
Card.displayName = "Card"
