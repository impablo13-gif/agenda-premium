import { describe, it, expect } from "vitest"
import { isModuleEnabled } from "./modules"

describe("isModuleEnabled", () => {
  it("is true by default (empty disabled list)", () => {
    expect(isModuleEnabled([], "/habitos")).toBe(true)
  })

  it("is false once the key is in disabledModules", () => {
    expect(isModuleEnabled(["habitos"], "/habitos")).toBe(false)
  })

  it("works with or without a leading slash", () => {
    expect(isModuleEnabled(["habitos"], "habitos")).toBe(false)
  })

  it("never disables a path that isn't in the list, e.g. core destinations", () => {
    expect(isModuleEnabled(["habitos"], "/hoy")).toBe(true)
  })
})
