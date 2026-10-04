import { ChevronLeft, ChevronRight } from "lucide-react"
import { IconButton } from "../ui/IconButton"
import { Button } from "../ui/Button"

interface DateNavProps {
  label: string
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

export function DateNav({ label, onPrev, onNext, onToday }: DateNavProps) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <h1 className="font-display text-xl font-medium capitalize text-text sm:text-2xl">{label}</h1>
      <div className="flex items-center gap-1.5">
        <Button variant="secondary" size="sm" onClick={onToday}>
          Hoy
        </Button>
        <IconButton aria-label="Anterior" onClick={onPrev}>
          <ChevronLeft size={18} />
        </IconButton>
        <IconButton aria-label="Siguiente" onClick={onNext}>
          <ChevronRight size={18} />
        </IconButton>
      </div>
    </div>
  )
}
