import clsx from "clsx"
import { Check } from "lucide-react"

interface CheckboxProps {
  checked: boolean
  onChange: () => void
  "aria-label"?: string
  size?: "sm" | "md"
}

export function Checkbox({ checked, onChange, size = "md", ...props }: CheckboxProps) {
  const dim = size === "sm" ? "h-4 w-4" : "h-5 w-5"
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={clsx(
        dim,
        "flex shrink-0 items-center justify-center rounded-md border transition-colors duration-150",
        checked ? "bg-accent border-accent text-white" : "border-border bg-surface hover:border-accent",
      )}
      {...props}
    >
      {checked && <Check size={size === "sm" ? 11 : 13} strokeWidth={3} />}
    </button>
  )
}
