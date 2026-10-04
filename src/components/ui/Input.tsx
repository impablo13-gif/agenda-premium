import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

const fieldClasses =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted outline-none transition-shadow focus:ring-2 focus:ring-accent/40 focus:border-accent"

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={clsx(fieldClasses, className)} {...props} />
  ),
)
Input.displayName = "Input"

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={clsx(fieldClasses, "resize-none", className)} {...props} />
  ),
)
Textarea.displayName = "Textarea"

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-text-muted">
      {children}
    </label>
  )
}
