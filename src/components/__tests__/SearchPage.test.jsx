import { describe, it, expect, vi, afterEach, beforeEach } from "vitest"
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react"
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom"
import SearchPage, { SEARCH_DEBOUNCE_MS } from "../SearchPage.jsx"
import { AppProvider } from "../../context/AppContext.jsx"
import { ToastProvider } from "../../context/ToastContext.jsx"

// Shows the current URL so we can check that ?q= is kept in sync
function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname + location.search}</div>
}

// SearchPage reads from AppContext, so it must be rendered inside the real providers + a router
function renderSearch(initialUrl = "/search", props = {}) {
  return render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <ToastProvider>
        <AppProvider>
          <Routes>
            <Route path="/search" element={<><SearchPage {...props} /><LocationProbe /></>} />
          </Routes>
        </AppProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

const searchBox = () => screen.getByLabelText(/Search concepts, notes, subjects, and topics/i)

// Type, then let the debounce timer finish
function typeAndWait(text) {
  fireEvent.change(searchBox(), { target: { value: text } })
  act(() => {
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
  })
}

describe("SearchPage", () => {
  // SearchPage shows a Wikipedia summary card -> never hit the real network in tests
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }))
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it("shows the welcome empty state before the user searches", () => {
    renderSearch()
    expect(screen.getByText("Search your whole degree.")).toBeInTheDocument()
  })

  it("is a controlled input: typed text appears in the box", () => {
    renderSearch()
    fireEvent.change(searchBox(), { target: { value: "matr" } })
    expect(searchBox()).toHaveValue("matr")
  })

  it("waits for the debounce delay before filtering results", () => {
    vi.useFakeTimers()
    renderSearch()

    fireEvent.change(searchBox(), { target: { value: "Matrices" } })
    // Still typing -> results not computed yet
    expect(screen.queryByRole("heading", { name: /Concepts \(/ })).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
    })
    expect(screen.getByRole("heading", { name: /Concepts \(/ })).toBeInTheDocument()
    expect(screen.getAllByText("Matrices").length).toBeGreaterThan(0)
  })

  it("shows 'Nothing found.' when no concept or note matches", () => {
    vi.useFakeTimers()
    renderSearch()
    typeAndWait("zzzz-no-such-topic")
    expect(screen.getByText("Nothing found.")).toBeInTheDocument()
    expect(screen.getByText(/0 results/)).toBeInTheDocument()
  })

  it("reads the starting query from the ?q= URL parameter", () => {
    vi.useFakeTimers()
    renderSearch("/search?q=Matrices")
    expect(searchBox()).toHaveValue("Matrices")
    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
    })
    expect(screen.getByRole("heading", { name: /Concepts \(/ })).toBeInTheDocument()
  })

  it("writes the debounced query back into the URL", () => {
    vi.useFakeTimers()
    renderSearch()
    typeAndWait("SQL")
    expect(screen.getByTestId("location")).toHaveTextContent("/search?q=SQL")
  })

  it("'Clear all filters' resets the search box and the URL", () => {
    vi.useFakeTimers()
    renderSearch()
    typeAndWait("zzzz-no-such-topic")
    fireEvent.click(screen.getAllByRole("button", { name: "Clear all filters" })[0])
    act(() => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
    })
    expect(searchBox()).toHaveValue("")
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/search$/)
  })

  it("calls onExplore with the concept id when a result is clicked", () => {
    vi.useFakeTimers()
    const onExplore = vi.fn()
    renderSearch("/search", { onExplore })
    typeAndWait("Matrices")
    fireEvent.click(screen.getAllByRole("button", { name: /^Matrices/ })[0])
    expect(onExplore).toHaveBeenCalledWith("matrices")
  })

  it("shows the quick-reference card for the top concept only when a query is typed", () => {
    vi.useFakeTimers()
    renderSearch()
    expect(screen.queryByLabelText(/Quick reference for/)).not.toBeInTheDocument()
    typeAndWait("Matrices")
    expect(screen.getByLabelText("Quick reference for Matrices")).toBeInTheDocument()
  })
})
