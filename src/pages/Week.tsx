import { useMemo, useState } from "react"
import { addWeeks, subWeeks } from "date-fns"
import { useNavigate, Link } from "react-router-dom"
import { NotebookPen } from "lucide-react"
import { DateNav } from "../components/layout/DateNav"
import { WeekView } from "../components/calendar/WeekView"
import { EventForm } from "../components/events/EventForm"
import { useUIStore } from "../store/uiStore"
import { useTasks } from "../hooks/useTasks"
import { useEvents } from "../hooks/useEvents"
import { useProfile } from "../hooks/useProfile"
import { formatHuman, fromDateKey, toDateKey, weekRange } from "../lib/date"
import type { CalendarEvent } from "../types"

export function Week() {
  const navigate = useNavigate()
  const { selectedDateKey, setSelectedDateKey } = useUIStore()
  const { profile } = useProfile()
  const { tasks } = useTasks()
  const { events, addEvent, updateEvent, deleteEvent } = useEvents()
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | "new" | null>(null)
  const [createDefault, setCreateDefault] = useState<{ date: string; hour?: number; allDay?: boolean } | null>(null)

  const date = fromDateKey(selectedDateKey)
  const weekStartsOn = profile?.weekStartsOn ?? 1
  const { start, end, days } = useMemo(() => weekRange(date, weekStartsOn), [date, weekStartsOn])

  return (
    <div className="animate-fade-in pb-8">
      <DateNav
        label={`${formatHuman(start, "d MMM")} — ${formatHuman(end, "d MMM yyyy")}`}
        onPrev={() => setSelectedDateKey(toDateKey(subWeeks(date, 1)))}
        onNext={() => setSelectedDateKey(toDateKey(addWeeks(date, 1)))}
        onToday={() => setSelectedDateKey(toDateKey(new Date()))}
      />
      <div className="px-4 sm:px-6">
        <Link to="/revision-semanal" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
          <NotebookPen size={15} />
          Revisión semanal
        </Link>
      </div>
      <WeekView
        days={days}
        tasks={tasks}
        events={events}
        timeFormat={profile?.timeFormat ?? "24h"}
        onSelectDay={(key) => {
          setSelectedDateKey(key)
          navigate("/hoy")
        }}
        onEditEvent={(event) => setEditingEvent(event)}
        onCreateEventAt={(dateKey, hour) => {
          setCreateDefault({ date: dateKey, hour })
          setEditingEvent("new")
        }}
        onCreateAllDayAt={(dateKey) => {
          setCreateDefault({ date: dateKey, allDay: true })
          setEditingEvent("new")
        }}
      />

      <EventForm
        key={editingEvent === "new" ? `new-${createDefault?.date}-${createDefault?.hour}-${createDefault?.allDay}` : (editingEvent?.id ?? "closed")}
        open={editingEvent !== null}
        onClose={() => {
          setEditingEvent(null)
          setCreateDefault(null)
        }}
        initial={editingEvent && editingEvent !== "new" ? editingEvent : undefined}
        defaultDate={createDefault?.date ?? selectedDateKey}
        defaultHour={createDefault?.hour}
        defaultAllDay={createDefault?.allDay}
        onSave={(e) => (editingEvent !== "new" && editingEvent ? updateEvent(editingEvent.id, e) : addEvent(e))}
        onDelete={
          editingEvent && editingEvent !== "new"
            ? () => {
                deleteEvent(editingEvent.id)
                setEditingEvent(null)
              }
            : undefined
        }
      />
    </div>
  )
}
