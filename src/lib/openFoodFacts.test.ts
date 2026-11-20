import { describe, it, expect } from "vitest"
import { parseOFFProduct, scaleOFFProduct } from "./openFoodFacts"

describe("parseOFFProduct", () => {
  it("maps a raw product's per-100g fields", () => {
    const product = parseOFFProduct({
      code: "123",
      product_name: "Pechuga de Pollo 92%",
      brands: "MERCADONA,Hacendado",
      image_front_small_url: "https://example.com/img.jpg",
      nutriments: { "energy-kcal_100g": 89, proteins_100g: 18.1, carbohydrates_100g: 1, fat_100g: 1.7 },
    })
    expect(product).toEqual({
      id: "123",
      name: "Pechuga de Pollo 92%",
      brand: "MERCADONA",
      imageUrl: "https://example.com/img.jpg",
      kcalPer100g: 89,
      proteinPer100g: 18.1,
      carbsPer100g: 1,
      fatPer100g: 1.7,
    })
  })

  it("returns null when there's no name or no calorie data", () => {
    expect(parseOFFProduct({ product_name: "Sin calorías" })).toBeNull()
    expect(parseOFFProduct({ nutriments: { "energy-kcal_100g": 100 } })).toBeNull()
  })

  it("falls back to the product name as id when there's no barcode", () => {
    const product = parseOFFProduct({ product_name: "Manzana", nutriments: { "energy-kcal_100g": 52 } })
    expect(product?.id).toBe("Manzana")
    expect(product?.brand).toBe("")
  })
})

describe("scaleOFFProduct", () => {
  const product = parseOFFProduct({
    product_name: "Arroz",
    nutriments: { "energy-kcal_100g": 130, proteins_100g: 2.7, carbohydrates_100g: 28, fat_100g: 0.3 },
  })!

  it("scales per-100g macros to the given quantity", () => {
    expect(scaleOFFProduct(product, 200)).toEqual({ kcal: 260, protein: 5.4, carbs: 56, fat: 0.6 })
  })

  it("scales down for quantities under 100g", () => {
    expect(scaleOFFProduct(product, 50)).toEqual({ kcal: 65, protein: 1.4, carbs: 14, fat: 0.2 })
  })
})
