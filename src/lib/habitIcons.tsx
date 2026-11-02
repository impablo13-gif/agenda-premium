import {
  Apple,
  Ban,
  Bike,
  BookOpen,
  Brain,
  Camera,
  Coffee,
  Dumbbell,
  Droplet,
  Flower2,
  Footprints,
  Guitar,
  Heart,
  Languages,
  Leaf,
  Moon,
  Music,
  Palette,
  PenLine,
  Smile,
  Sun,
  Waves,
  type LucideIcon,
} from "lucide-react"

export const HABIT_ICONS: Record<string, LucideIcon> = {
  Droplet,
  BookOpen,
  Dumbbell,
  Moon,
  Brain,
  Footprints,
  Apple,
  PenLine,
  Music,
  Sun,
  Heart,
  Coffee,
  Ban,
  Palette,
  Languages,
  Bike,
  Waves,
  Flower2,
  Smile,
  Guitar,
  Camera,
  Leaf,
}

export const HABIT_ICON_NAMES = Object.keys(HABIT_ICONS)

interface HabitIconProps {
  name: string
  size?: number
  strokeWidth?: number
  className?: string
}

/** Looks up an icon by name and renders it — a stable component so React
 *  doesn't treat a dynamically-chosen icon as a freshly-created one each
 *  render (see the static-components lint rule). */
export function HabitIcon({ name, ...props }: HabitIconProps) {
  const Icon = HABIT_ICONS[name] ?? Dumbbell
  return <Icon {...props} />
}
