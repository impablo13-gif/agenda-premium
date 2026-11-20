import clsx from "clsx"

export interface EmojiScaleOption {
  value: number
  emoji: string
  label: string
}

interface EmojiScaleProps {
  value: number | null
  onChange: (value: number) => void
  options: EmojiScaleOption[]
}

/** A row of tappable emoji "pills" for a 1-5 self-report scale — picked over a text button grid to read at a glance and feel good to tap. */
export function EmojiScale({ value, onChange, options }: EmojiScaleProps) {
  const selected = options.find((o) => o.value === value)

  return (
    <div>
      <div className="flex justify-between gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-label={o.label}
            aria-pressed={value === o.value}
            className={clsx(
              "flex h-12 flex-1 items-center justify-center rounded-2xl text-2xl transition-all duration-200",
              value === o.value
                ? "scale-110 bg-accent-soft shadow-soft"
                : "bg-surface-hover opacity-60 hover:-translate-y-0.5 hover:opacity-100",
            )}
          >
            {o.emoji}
          </button>
        ))}
      </div>
      <p className="mt-1.5 h-4 text-center text-xs font-medium text-accent">{selected?.label ?? ""}</p>
    </div>
  )
}
