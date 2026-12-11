import { afterEach, describe, expect, it, vi } from "vitest"
import { planAction } from "./assistantActions"
import { assistantContext } from "./assistantContext"
import { askGemini } from "./gemini"
import type { Task } from "../types"

const task = (title: string, dueDate: string | null, done = false) =>
  ({ id: title, title, dueDate, done, recurrence: null, completedDates: [] }) as unknown as Task

afterEach(() => vi.unstubAllGlobals())

describe("assistantContext", () => {
  it("separa la agenda, lo atrasado y lo que no tiene fecha", () => {
    const text = assistantContext(
      {
        tasks: [task("Entrenar", "2026-12-11"), task("Factura", "2026-12-01"), task("Leer", null), task("Vieja", "2026-12-01", true)],
        events: [],
        habits: [],
        habitLogs: {},
        goals: [],
      },
      "2026-12-11",
    )
    expect(text).toContain("tarea (pendiente): Entrenar")
    expect(text).toContain("Factura (era para 2026-12-01)")
    expect(text).toContain("TAREAS SIN FECHA:\n  Leer")
    expect(text).not.toContain("Vieja")
  })
})

describe("askGemini", () => {
  it("manda la clave en la cabecera, no en la URL, y devuelve el texto", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "Hola" }] } }] })),
    )
    vi.stubGlobal("fetch", fetchMock)
    await expect(askGemini("clave-falsa", "s", [{ role: "user", text: "q" }])).resolves.toEqual({ text: "Hola", calls: [] })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).not.toContain("clave-falsa")
    expect(init.headers["x-goog-api-key"]).toBe("clave-falsa")
  })

  it("explica una clave rechazada", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 403 })))
    await expect(askGemini("x", "s", [])).rejects.toThrow("Revisa la clave")
  })
})

describe("planAction", () => {
  const deps = () => ({
    tasks: [task("Factura", "2026-12-01")],
    habits: [],
    habitLogs: {},
    today: "2026-12-11",
    addTask: vi.fn(),
    addEvent: vi.fn(),
    toggleTaskDone: vi.fn(),
    setLogValue: vi.fn(),
  })

  it("no escribe nada hasta que se ejecuta, y crea el evento con su duración", () => {
    const d = deps()
    const action = planAction(
      { name: "crear_evento", args: { titulo: "Partido", fecha: "2026-12-12", hora: "18:00", duracion_min: 90 } },
      d,
    )
    expect(action?.label).toContain("de 18:00 a 19:30")
    expect(d.addEvent).not.toHaveBeenCalled()
    action?.run()
    expect(d.addEvent).toHaveBeenCalledWith(expect.objectContaining({ title: "Partido", allDay: false }))
  })

  it("rechaza fechas mal formadas, tareas que no existen y funciones desconocidas", () => {
    expect(planAction({ name: "crear_tarea", args: { titulo: "X", fecha: "mañana" } }, deps())).toBeNull()
    expect(planAction({ name: "completar_tarea", args: { titulo: "Otra" } }, deps())).toBeNull()
    expect(planAction({ name: "borrar_todo", args: {} }, deps())).toBeNull()
    expect(planAction({ name: "completar_tarea", args: { titulo: "factura" } }, deps())).not.toBeNull()
  })
})
