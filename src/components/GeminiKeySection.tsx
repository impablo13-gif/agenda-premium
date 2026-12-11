import { useState } from "react"
import { Button } from "./ui/Button"
import { Card } from "./ui/Card"
import { Input, Label } from "./ui/Input"

// Solo en este dispositivo: no se sube a Firebase ni entra en la exportación.
const KEY = "aurel:gemini-key"

export function GeminiKeySection() {
  const [saved, setSaved] = useState(() => !!localStorage.getItem(KEY))
  const [value, setValue] = useState("")

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">API key de Google Gemini</h2>
      <Card variant="default">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            localStorage.setItem(KEY, value.trim())
            setSaved(true)
            setValue("")
          }}
        >
          <Label htmlFor="gemini-key">{saved ? "Hay una clave guardada. Pega otra para cambiarla." : "Pega tu clave"}</Label>
          <div className="flex items-center gap-2">
            <Input id="gemini-key" type="password" autoComplete="off" placeholder="Pegar API key" value={value} onChange={(e) => setValue(e.target.value)} />
            <Button type="submit" variant="secondary" disabled={!value.trim()}>Guardar</Button>
          </div>
        </form>
        <p className="mt-2 text-xs text-text-muted">
          Se guarda solo en este dispositivo.{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline">Crear una clave</a>
        </p>
        {saved && (
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => { localStorage.removeItem(KEY); setSaved(false) }}>
            Borrar clave
          </Button>
        )}
      </Card>
    </section>
  )
}
