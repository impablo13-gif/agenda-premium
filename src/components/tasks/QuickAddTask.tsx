import { useState } from "react"
import { Plus } from "lucide-react"
import { Input } from "../ui/Input"
import { useTasks } from "../../hooks/useTasks"

export function QuickAddTask({ defaultDate }: { defaultDate: string | null }) {
  const { addTask } = useTasks()
  const [value, setValue] = useState("")

  async function submit() {
    if (!value.trim()) return
    await addTask({
      title: value.trim(),
      notes: "",
      done: false,
      dueDate: defaultDate,
      reminderTime: null,
      reminderAt: null,
      priority: "none",
      categoryId: null,
      subtasks: [],
      recurrence: null,
    })
    setValue("")
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-2 py-1.5 transition-colors focus-within:border-accent">
      <Plus size={16} className="shrink-0 text-text-muted" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit()
        }}
        placeholder="Añadir una tarea rápida y pulsar Enter"
        className="border-0 bg-transparent px-0 py-1 focus:ring-0"
      />
    </div>
  )
}
