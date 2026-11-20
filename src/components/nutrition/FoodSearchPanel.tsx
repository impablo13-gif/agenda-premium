import { useEffect, useRef, useState } from "react"
import { Apple, Loader2, Search } from "lucide-react"
import { Input } from "../ui/Input"
import { searchOpenFoodFacts } from "../../lib/openFoodFacts"
import { moduleSoftBgStyle, moduleTextClass } from "../../lib/moduleAccent"
import type { OFFProduct } from "../../lib/openFoodFacts"

interface FoodSearchPanelProps {
  onPick: (product: OFFProduct) => void
}

function ProductThumb({ product }: { product: OFFProduct }) {
  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt=""
        className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-soft"
        loading="lazy"
      />
    )
  }
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${moduleTextClass.nutrition}`}
      style={moduleSoftBgStyle("nutrition")}
    >
      <Apple size={20} strokeWidth={1.75} />
    </div>
  )
}

export function FoodSearchPanel({ onPick }: FoodSearchPanelProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<OFFProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const requestId = useRef(0)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setLoading(false)
      setError("")
      return
    }

    const id = ++requestId.current
    setLoading(true)
    setError("")
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const products = await searchOpenFoodFacts(trimmed, controller.signal)
        if (id === requestId.current) setResults(products)
      } catch (err) {
        if (id === requestId.current && !(err instanceof DOMException && err.name === "AbortError")) {
          setResults([])
          setError("No se pudo buscar. Comprueba tu conexión.")
        }
      } finally {
        if (id === requestId.current) setLoading(false)
      }
    }, 400)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca un alimento (p. ej. yogur natural)"
          className="rounded-xl pl-9"
        />
        {loading && (
          <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-text-muted" />
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      {!error && query.trim().length >= 2 && !loading && results.length === 0 && (
        <p className="py-2 text-center text-sm text-text-muted">Sin resultados para «{query.trim()}».</p>
      )}

      {results.length > 0 && (
        <div className="-mx-1 flex max-h-72 flex-col gap-1.5 overflow-y-auto px-1 py-0.5">
          {results.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onPick(product)}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface/80 p-2 text-left backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-accent hover:shadow-raised active:translate-y-0 active:shadow-soft"
            >
              <ProductThumb product={product} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">{product.name}</p>
                {product.brand && <p className="truncate text-xs text-text-muted">{product.brand}</p>}
              </div>
              <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 font-numeric text-xs font-semibold text-accent">
                {product.kcalPer100g} kcal
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
