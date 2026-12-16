import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import Dashboard from "../Dashboard.jsx"
import { AppProvider } from "../../context/AppContext.jsx"
import { ToastProvider } from "../../context/ToastContext.jsx"
import { concepts } from "../../data/concepts.js"

// Render the dashboard inside the same providers the real app uses,
// plus a few placeholder routes so we can check where navigation goes.
function renderDashboard(props = {}) {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <ToastProvider>
        <AppProvider>
          <Routes>
            <Route path="/dashboard" element={<Dashboard {...props} />} />
            <Route path="/notes" element={<h1>Notes route</h1>} />
            <Route path="/knowledge" element={<h1>Knowledge route</h1>} />
          </Routes>
        </AppProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

const averageRetention = Math.round(concepts.reduce((s, c) => s + c.retention, 0) / concepts.length)

describe("Dashboard", () => {
  afterEach(cleanup)

  it("shows the total number of concepts and the knowledge health", () => {
    renderDashboard()
    expect(screen.getByLabelText(`Knowledge health ${averageRetention}%`)).toBeInTheDocument()
    expect(screen.getByText(String(concepts.length))).toBeInTheDocument()
  })

  it("lists 'Needs Revision' concepts weakest first", () => {
    renderDashboard()
    const weakest = concepts.filter((c) => c.retention < 65).sort((a, b) => a.retention - b.retention)[0]
    const firstItem = document.querySelector(".attention-list .attention-name")
    expect(firstItem).toHaveTextContent(weakest.name)
  })

  it("switches revision tabs and marks the active tab with aria-selected", () => {
    renderDashboard()
    const tab = screen.getByRole("tab", { name: /Recently Reviewed/ })
    expect(tab).toHaveAttribute("aria-selected", "false")

    fireEvent.click(tab)

    expect(tab).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText(/No concepts reviewed yet in this session/)).toBeInTheDocument()
  })

  it("calls onExplore with the concept id when a concept is clicked", () => {
    const onExplore = vi.fn()
    renderDashboard({ onExplore })
    fireEvent.click(document.querySelector(".attention-main-btn"))
    expect(onExplore).toHaveBeenCalledTimes(1)
    expect(typeof onExplore.mock.calls[0][0]).toBe("string")
  })

  it("Review button calls onRefresh without also triggering explore", () => {
    const onExplore = vi.fn()
    const onRefresh = vi.fn()
    renderDashboard({ onExplore, onRefresh })
    fireEvent.click(screen.getAllByRole("button", { name: "Review" })[0])
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(onExplore).not.toHaveBeenCalled()
  })

  it("quick action 'My Notes' navigates to /notes (React Router)", () => {
    renderDashboard()
    const quick = document.querySelector(".quick-actions")
    fireEvent.click(within(quick).getByRole("button", { name: "My Notes" }))
    expect(screen.getByRole("heading", { name: "Notes route" })).toBeInTheDocument()
  })

  it("shows 0% instead of NaN% when there are no concepts", () => {
    renderDashboard({ conceptsLive: [], conceptsLiveById: {}, activities: [] })
    expect(screen.getByLabelText("Knowledge health 0%")).toBeInTheDocument()
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
  })
})
