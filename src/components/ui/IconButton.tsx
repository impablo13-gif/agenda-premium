import { type ButtonHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string
  active?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, active, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-all duration-150 hover:bg-surface-hover hover:text-text active:scale-90 disabled:opacity-40 disabled:pointer-events-none disabled:active:scale-100",
          active && "bg-accent-soft text-accent hover:bg-accent-soft hover:text-accent",
          className,
        )}
        {...props}
      />
    )
  },
)
IconButton.displayName = "IconButton"
