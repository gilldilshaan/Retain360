import { describe, it, expect, afterEach, vi } from "vitest"
import { renderHook, act, cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom"
import { AppProvider, useApp, deriveStatus } from "../AppContext.jsx"
import { ToastProvider } from "../ToastContext.jsx"
import { conceptsById } from "../../data/concepts.js"

// Wrapper = the providers a component needs to call useApp()
function wrapper({ children }) {
  return (
    <MemoryRouter initialEntries={["/dashboard"]}>
      <ToastProvider>
        <AppProvider>{children}</AppProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

describe("deriveStatus (pure function)", () => {
  it.each([
    [90, "strong"],
    [75, "strong"],
    [74, "normal"],
    [55, "normal"],
    [54, "fading"],
    [0, "fading"],
  ])("retention %i -> %s", (retention, expected) => {
    expect(deriveStatus(retention)).toBe(expected)
  })
})

describe("AppContext", () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it("useApp throws a clear error when used outside AppProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {}) // hide React's error log
    expect(() => renderHook(() => useApp())).toThrow("useApp must be used within an AppProvider")
  })

  it("provides live concepts to any consumer without prop drilling", () => {
    const { result } = renderHook(() => useApp(), { wrapper })
    expect(result.current.conceptsLive.length).toBeGreaterThan(0)
    expect(result.current.conceptsLiveById.matrices.name).toBe("Matrices")
  })

  it("handleReviewed adds +14 retention, updates status and logs an activity", () => {
    const { result } = renderHook(() => useApp(), { wrapper })
    const before = conceptsById.limits.retention

    act(() => result.current.handleReviewed("limits"))

    const after = result.current.conceptsLiveById.limits
    expect(after.retention).toBe(Math.min(100, before + 14))
    expect(after.status).toBe(deriveStatus(after.retention))
    expect(result.current.activities[0]).toMatchObject({ icon: "✓", conceptId: "limits" })
    expect(result.current.toast).toMatch(/Limits reviewed/)
  })

  it("retention never goes above 100", () => {
    const { result } = renderHook(() => useApp(), { wrapper })
    for (let i = 0; i < 10; i++) act(() => result.current.handleReviewed("matrices"))
    expect(result.current.conceptsLiveById.matrices.retention).toBe(100)
  })

  it("goToConcept selects the concept and navigates to /knowledge", () => {
    let api
    function Probe() {
      api = useApp()
      return <p data-testid="path">{useLocation().pathname}</p>
    }
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <ToastProvider>
          <AppProvider>
            <Routes>
              <Route path="*" element={<Probe />} />
            </Routes>
          </AppProvider>
        </ToastProvider>
      </MemoryRouter>
    )

    act(() => api.goToConcept("matrices"))

    expect(screen.getByTestId("path")).toHaveTextContent("/knowledge")
    expect(api.selectedId).toBe("matrices")
    expect(api.activities[0]).toMatchObject({ icon: "→", conceptId: "matrices" })
  })
})
