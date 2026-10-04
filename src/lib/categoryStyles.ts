import type { CategoryColor } from "../types"

// Tailwind needs literal class strings to detect them at build time, so
// dynamic concatenation like `bg-cat-${color}` is intentionally avoided
// in favor of these lookup maps.
export const categoryDotClass: Record<CategoryColor, string> = {
  sage: "bg-cat-sage",
  blue: "bg-cat-blue",
  mauve: "bg-cat-mauve",
  ochre: "bg-cat-ochre",
  terracotta: "bg-cat-terracotta",
  slate: "bg-cat-slate",
}

export const categorySolidClass: Record<CategoryColor, string> = {
  sage: "bg-cat-sage text-white",
  blue: "bg-cat-blue text-white",
  mauve: "bg-cat-mauve text-white",
  ochre: "bg-cat-ochre text-white",
  terracotta: "bg-cat-terracotta text-white",
  slate: "bg-cat-slate text-white",
}
