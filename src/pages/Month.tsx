import { useMemo } from "react"
import { addMonths, subMonths } from "date-fns"
import { useNavigate } from "react-router-dom"
import { DateNav } from "../components/layout/DateNav"
import { MonthView } from "../components/calendar/MonthView"
import { useUIStore } from "../store/uiStore"
import { useTasks } from "../hooks/useTasks"
import { useEvents } from "../hooks/useEvents"
import { useProfile } from "../hooks/useProfile"
import { formatHuman, fromDateKey, monthGrid, toDateKey } from "../lib/date"

export function Month() {
  const navigate = useNavigate()
  const { selectedDateKey, setSelectedDateKey } = useUIStore()
  const { profile } = useProfile()
  const { tasks } = useTasks()
  const { events } = useEvents()

  const date = fromDateKey(selectedDateKey)
  const weekStartsOn = profile?.weekStartsOn ?? 1
  const days = useMemo(() => monthGrid(date, weekStartsOn), [date, weekStartsOn])

  return (
    <div className="mx-auto max-w-3xl animate-fade-in pb-8">
      <DateNav
        label={formatHuman(date, "MMMM yyyy")}
        onPrev={() => setSelectedDateKey(toDateKey(subMonths(date, 1)))}
        onNext={() => setSelectedDateKey(toDateKey(addMonths(date, 1)))}
        onToday={() => setSelectedDateKey(toDateKey(new Date()))}
      />
      <div className="px-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
          <MonthView
            days={days}
            month={date}
            tasks={tasks}
            events={events}
            selectedDateKey={selectedDateKey}
            onSelectDate={(key) => {
              setSelectedDateKey(key)
              navigate("/hoy")
            }}
          />
        </div>
      </div>
    </div>
  )
}
