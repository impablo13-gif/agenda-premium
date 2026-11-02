import { describe, it, expect } from "vitest"
import { allTags, searchNotes, sortNotes } from "./notes"
import type { Note } from "../types"

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: "n1",
    title: "Idea de proyecto",
    body: "Montar una app de hábitos",
    tags: ["proyectos"],
    type: "idea",
    pinned: false,
    archived: false,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

describe("searchNotes", () => {
  it("returns everything for an empty query", () => {
    const notes = [makeNote({ id: "a" }), makeNote({ id: "b" })]
    expect(searchNotes(notes, "")).toHaveLength(2)
  })

  it("matches title, body or tags, case/accent-insensitive", () => {
    const notes = [
      makeNote({ id: "a", title: "Reunión técnica" }),
      makeNote({ id: "b", title: "Otra cosa", body: "nada relevante", tags: ["x"] }),
    ]
    expect(searchNotes(notes, "reunion tecnica").map((n) => n.id)).toEqual(["a"])
  })

  it("matches by tag", () => {
    const notes = [makeNote({ id: "a", tags: ["finanzas"] }), makeNote({ id: "b", tags: ["salud"] })]
    expect(searchNotes(notes, "finanzas").map((n) => n.id)).toEqual(["a"])
  })
})

describe("allTags", () => {
  it("collects unique tags across notes, sorted", () => {
    const notes = [makeNote({ tags: ["b", "a"] }), makeNote({ tags: ["a", "c"] })]
    expect(allTags(notes)).toEqual(["a", "b", "c"])
  })
})

describe("sortNotes", () => {
  it("puts pinned notes first, then most recently updated", () => {
    const old = makeNote({ id: "old", pinned: false, updatedAt: 1 })
    const recent = makeNote({ id: "recent", pinned: false, updatedAt: 2 })
    const pinned = makeNote({ id: "pinned", pinned: true, updatedAt: 0 })
    expect(sortNotes([old, recent, pinned]).map((n) => n.id)).toEqual(["pinned", "recent", "old"])
  })
})
