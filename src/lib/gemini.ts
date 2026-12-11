const MODEL = "gemini-3.8-flash"

export interface ChatTurn {
  role: "user" | "model"
  text: string
}

export interface ToolCall {
  name: string
  args: Record<string, unknown>
}

/** The key goes in a header (never in the URL) straight from this device to Google. */
export async function askGemini(
  key: string,
  system: string,
  turns: ChatTurn[],
  tools?: object[],
): Promise<{ text: string; calls: ToolCall[] }> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
      ...(tools && { tools: [{ functionDeclarations: tools }] }),
    }),
    signal: AbortSignal.timeout(60_000),
  }).catch(() => {
    throw new Error("No llego a Gemini. Comprueba tu conexión.")
  })
  if (res.status === 429) throw new Error("Has llegado al límite gratuito de Gemini. Prueba más tarde.")
  if ([400, 401, 403].includes(res.status)) throw new Error("Google no acepta la petición. Revisa la clave en Ajustes.")
  if (!res.ok) throw new Error(`Gemini ha fallado (error ${res.status}).`)
  const body = await res.json().catch(() => null)
  const parts: { text?: string; functionCall?: { name: string; args?: Record<string, unknown> } }[] =
    body?.candidates?.[0]?.content?.parts ?? []
  const text = parts.map((p) => p.text ?? "").join("").trim()
  const calls = parts.flatMap((p) => (p.functionCall ? [{ name: p.functionCall.name, args: p.functionCall.args ?? {} }] : []))
  if (!text && !calls.length) throw new Error("Gemini no ha devuelto respuesta.")
  return { text, calls }
}
