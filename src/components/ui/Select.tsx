import { type SelectHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"
import { ChevronDown } from "lucide-react"

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={clsx(
          "w-full appearance-none rounded-lg border border-border bg-surface px-3 py-2 pr-8 text-sm text-text outline-none transition-shadow focus:ring-2 focus:ring-accent/40 focus:border-accent",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted"
      />
    </div>
  ),
)
Select.displayName = "Select"
