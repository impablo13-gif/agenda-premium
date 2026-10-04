import { useEffect } from "react"
import type { ThemePreference } from "../types"

export function useApplyTheme(theme: ThemePreference | undefined) {
  useEffect(() => {
    const root = document.documentElement
    if (theme === "light" || theme === "dark") {
      root.dataset.theme = theme
    } else {
      delete root.dataset.theme
    }
  }, [theme])
}
