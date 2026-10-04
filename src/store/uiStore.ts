import { create } from "zustand"
import { todayKey } from "../lib/date"

interface UIState {
  selectedDateKey: string
  setSelectedDateKey: (key: string) => void
  quickAddOpen: boolean
  setQuickAddOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  selectedDateKey: todayKey(),
  setSelectedDateKey: (key) => set({ selectedDateKey: key }),
  quickAddOpen: false,
  setQuickAddOpen: (open) => set({ quickAddOpen: open }),
}))
