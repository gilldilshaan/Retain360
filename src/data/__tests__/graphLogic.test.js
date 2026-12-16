import { describe, it, expect } from "vitest"
import { concepts, conceptsById } from "../concepts.js"
import { connections, relatedChainIds } from "../connections.js"
import { findDebt } from "../../components/KnowledgeDebt.jsx"
import { buildLineage } from "../../components/KnowledgeLineage.jsx"

describe("relatedChainIds (graph highlighting)", () => {
  it("includes the selected concept itself", () => {
    expect(relatedChainIds("neural-networks").has("neural-networks")).toBe(true)
  })

  it("includes ancestors through several semesters", () => {
    const chain = relatedChainIds("neural-networks")
    expect(chain.has("matrix-multiplication")).toBe(true)
    expect(chain.has("matrices")).toBe(true)
  })

  it("includes descendants", () => {
    const chain = relatedChainIds("neural-networks")
    expect(chain.has("deep-learning")).toBe(true)
  })

  it("does not light up the whole graph (unrelated concepts stay out)", () => {
    const chain = relatedChainIds("neural-networks")
    expect(chain.size).toBeLessThan(concepts.length)
    expect(chain.has("threads")).toBe(false)
  })

  it("only returns ids that are real concepts", () => {
    for (const id of relatedChainIds("transformers")) {
      expect(conceptsById[id]).toBeDefined()
    }
  })
})

describe("connections", () => {
  it("never links a concept to itself or to a missing concept", () => {
    for (const edge of connections) {
      expect(edge.source).not.toBe(edge.target)
      expect(conceptsById[edge.source]).toBeDefined()
      expect(conceptsById[edge.target]).toBeDefined()
    }
  })

  it("keeps one edge per pair of concepts", () => {
    const keys = connections.map((e) => [e.source, e.target].sort().join("~"))
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe("findDebt (knowledge debt)", () => {
  const lookup = {
    a: { id: "a", name: "A", retention: 42, prerequisites: [] },
    b: { id: "b", name: "B", retention: 48, prerequisites: [] },
    c: { id: "c", name: "C", retention: 90, prerequisites: [] },
    target: { id: "target", prerequisites: ["a", "b", "c"] },
  }

  it("returns the weakest prerequisite under 50%", () => {
    expect(findDebt(lookup.target, lookup).id).toBe("a")
  })

  it("returns null when every prerequisite is 50% or higher", () => {
    expect(findDebt({ id: "x", prerequisites: ["c"] }, lookup)).toBeNull()
  })

  it("returns null when there is no concept", () => {
    expect(findDebt(null, lookup)).toBeNull()
  })
})

describe("buildLineage", () => {
  it("orders prerequisites, then the concept, then later concepts", () => {
    const lookup = {
      a: { id: "a", semester: 1, prerequisites: [], usedIn: ["b"] },
      b: { id: "b", semester: 2, prerequisites: ["a"], usedIn: ["c"] },
      c: { id: "c", semester: 3, prerequisites: ["b"], usedIn: [] },
    }
    expect(buildLineage(lookup.b, lookup).map((c) => c.id)).toEqual(["a", "b", "c"])
  })

  it("stays at 3 concepts up and 3 down at most", () => {
    const chain = buildLineage(conceptsById["neural-networks"], conceptsById)
    expect(chain.length).toBeLessThanOrEqual(7)
  })
})
