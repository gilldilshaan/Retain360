import React from "react"
import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import KnowledgeGraph from "../KnowledgeGraph.jsx"
import RetentionIndicator from "../RetentionIndicator.jsx"
import { concepts } from "../../data/concepts.js"
import { connections } from "../../data/connections.js"

function renderGraph(props = {}) {
  const handlers = {
    onSelect: vi.fn(),
    onHover: vi.fn(),
    onClear: vi.fn(),
    bookmarkConcept: vi.fn(),
    unbookmarkConcept: vi.fn(),
    masterConcept: vi.fn(),
    unmasterConcept: vi.fn(),
  }
  render(
    <KnowledgeGraph
      concepts={concepts}
      connections={connections}
      selectedId={null}
      hoveredId={null}
      showPrerequisites
      showRelated
      viewRef={{ current: null }}
      bookmarkedIds={[]}
      masteredIds={[]}
      selectConcept={vi.fn()}
      {...handlers}
      {...props}
    />
  )
  return handlers
}

describe("KnowledgeGraph", () => {
  it("renders one button per concept", () => {
    renderGraph()
    expect(screen.getAllByRole("button", { name: /retention/i })).toHaveLength(concepts.length)
  })

  it("selects a concept when its node is clicked", async () => {
    const { onSelect } = renderGraph()
    await userEvent.click(screen.getByRole("button", { name: /^Neural Networks/ }))
    expect(onSelect).toHaveBeenCalledWith("neural-networks")
  })

  it("dims unrelated concepts and highlights the chain once something is selected", () => {
    renderGraph({ selectedId: "neural-networks" })
    const unrelated = screen.getByRole("button", { name: /^Threads/ })
    const related = screen.getByRole("button", { name: /^Matrices/ })
    expect(unrelated.className).toContain("dim")
    expect(related.className).toContain("highlighted")
  })

  it("marks the selected node with aria-pressed", () => {
    renderGraph({ selectedId: "matrices" })
    expect(screen.getByRole("button", { name: /^Matrices/ })).toHaveAttribute("aria-pressed", "true")
  })
})

describe("RetentionIndicator", () => {
  it("exposes the value as an accessible meter", () => {
    render(<RetentionIndicator value={42} />)
    const meter = screen.getByRole("meter")
    expect(meter).toHaveAttribute("aria-valuenow", "42")
    expect(screen.getByText("Fading")).toBeInTheDocument()
  })
})
