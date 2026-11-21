import clsx from "clsx"

interface SwitchProps {
  checked: boolean
  onChange: () => void
  "aria-label"?: string
}

export function Switch({ checked, onChange, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={clsx(
        "relative h-6 w-11 shrink-0 rounded-full transition-all duration-200 active:scale-95",
        checked ? "bg-accent" : "bg-surface-hover",
      )}
      {...props}
    >
      <span
        className={clsx(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-soft transition-transform duration-200",
          checked ? "translate-x-[22px]" : "translate-x-0.5",
        )}
      />
    </button>
  )
}
