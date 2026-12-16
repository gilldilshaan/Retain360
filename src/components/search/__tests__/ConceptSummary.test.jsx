import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, fireEvent, cleanup } from "@testing-library/react"
import ConceptSummary from "../ConceptSummary.jsx"

// Small helper to build a fake fetch Response
const jsonResponse = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body })

const matrixPage = {
  title: "Matrix (mathematics)",
  extract: "A matrix is a rectangular array of numbers.",
  type: "standard",
  content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Matrix_(mathematics)" } },
}

describe("ConceptSummary (REST API states)", () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("shows a loading state first, then the summary (success)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, matrixPage)))
    render(<ConceptSummary conceptName="Matrices" />)

    expect(screen.getByRole("status")).toHaveTextContent("Loading summary for Matrices")
    expect(await screen.findByText("A matrix is a rectangular array of numbers.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Read full article/ })).toHaveAttribute("href", matrixPage.content_urls.desktop.page)
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/page/summary/Matrices"), expect.any(Object))
  })

  it("shows the empty state when Wikipedia returns 404", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(404, {})))
    render(<ConceptSummary conceptName="Knowledge Debt" />)
    expect(await screen.findByText("No external summary found for Knowledge Debt.")).toBeInTheDocument()
  })

  it("treats disambiguation pages as empty", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { ...matrixPage, type: "disambiguation" })))
    render(<ConceptSummary conceptName="SQL" />)
    expect(await screen.findByText(/No external summary found/)).toBeInTheDocument()
  })

  it("shows an error with a Retry button, and Retry fetches again", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce(jsonResponse(200, matrixPage))
    vi.stubGlobal("fetch", fetchMock)

    render(<ConceptSummary conceptName="Matrices" />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Network down")

    fireEvent.click(screen.getByRole("button", { name: "Retry" }))

    expect(await screen.findByText("A matrix is a rectangular array of numbers.")).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("shows an error for server errors like 500", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(500, {})))
    render(<ConceptSummary conceptName="Matrices" />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Wikipedia request failed (500)")
  })
})
