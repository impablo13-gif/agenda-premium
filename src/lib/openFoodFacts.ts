// Open Food Facts is a free, open, CORS-enabled product database — no API
// key, no account. We only use the legacy text-search endpoint, read-only.
const SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl"

export interface OFFProduct {
  id: string
  name: string
  brand: string
  imageUrl: string | null
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

interface RawOFFProduct {
  code?: string
  product_name?: string
  brands?: string
  image_front_small_url?: string
  nutriments?: Record<string, number>
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

/** Maps a raw Open Food Facts product into our shape, or null if it's missing a name or calorie data we can use. */
export function parseOFFProduct(raw: RawOFFProduct): OFFProduct | null {
  const name = raw.product_name?.trim()
  const kcal = raw.nutriments?.["energy-kcal_100g"]
  if (!name || kcal == null) return null
  return {
    id: raw.code ?? name,
    name,
    brand: raw.brands?.split(",")[0]?.trim() ?? "",
    imageUrl: raw.image_front_small_url ?? null,
    kcalPer100g: Math.round(kcal),
    proteinPer100g: round1(raw.nutriments?.["proteins_100g"] ?? 0),
    carbsPer100g: round1(raw.nutriments?.["carbohydrates_100g"] ?? 0),
    fatPer100g: round1(raw.nutriments?.["fat_100g"] ?? 0),
  }
}

/** Per-100g macros scaled to a given quantity, rounded for display. */
export function scaleOFFProduct(product: OFFProduct, grams: number) {
  const factor = grams / 100
  return {
    kcal: Math.round(product.kcalPer100g * factor),
    protein: round1(product.proteinPer100g * factor),
    carbs: round1(product.carbsPer100g * factor),
    fat: round1(product.fatPer100g * factor),
  }
}

/** Searches Open Food Facts by free text. Empty/short queries return no results without hitting the network. */
export async function searchOpenFoodFacts(query: string, signal?: AbortSignal): Promise<OFFProduct[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const params = new URLSearchParams({
    search_terms: trimmed,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "20",
    fields: "code,product_name,brands,image_front_small_url,nutriments",
    lc: "es",
  })

  const res = await fetch(`${SEARCH_URL}?${params}`, { signal })
  if (!res.ok) throw new Error("No se pudo buscar en Open Food Facts.")
  const data = (await res.json()) as { products?: RawOFFProduct[] }
  const seen = new Set<string>()
  const results: OFFProduct[] = []
  for (const raw of data.products ?? []) {
    const product = parseOFFProduct(raw)
    if (!product || seen.has(product.id)) continue
    seen.add(product.id)
    results.push(product)
    if (results.length >= 15) break
  }
  return results
}
