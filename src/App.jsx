import React, { useState, useEffect, useCallback, lazy, Suspense } from "react"
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom"

import Sidebar from "./components/Sidebar.jsx"
import TopHeader from "./components/TopHeader.jsx"
import KnowledgeMapPage from "./components/KnowledgeMapPage.jsx"
import Dashboard from "./components/Dashboard.jsx"
const NotesPage = lazy(() => import("./components/NotesPage.jsx"))
const NoteDetailPage = lazy(() => import("./components/NoteDetailPage.jsx"))
// Code splitting: these pages are only downloaded when the user first opens them.
// Dashboard + Knowledge Web stay eager because they are the first screens people see.
const SearchPage = lazy(() => import("./components/SearchPage.jsx"))
const KnowledgeHealth = lazy(() => import("./components/KnowledgeHealth.jsx"))
const SubjectsPage = lazy(() => import("./components/SubjectsPage.jsx"))
const ProfilePage = lazy(() => import("./components/ProfilePage.jsx"))
import RefreshModal from "./components/RefreshModal.jsx"
import LandingPage from "./components/LandingPage.jsx"

import { conceptsById } from "./data/concepts.js"
import { AppProvider, useApp } from "./context/AppContext.jsx"

const PAGE_META = {
  "/dashboard": { eyebrow: "My Knowledge", title: "Dashboard", sub: "Your whole degree, one connected system." },
  "/knowledge": { eyebrow: "My Knowledge", title: "Knowledge Web", sub: "See how everything you've learned connects." },
  "/memory": { eyebrow: "My Knowledge", title: "Memory", sub: "What you remember — and what's fading." },
  "/notes": { eyebrow: "My Library", title: "My Notes", sub: "Everything you've written, searchable." },
  "/subjects": { eyebrow: "My Knowledge", title: "Subjects", sub: "Courses across all four years." },
  "/search": { eyebrow: "My Library", title: "Search", sub: "Search concepts, notes, and coursework." },
  "/profile": { eyebrow: "Account", title: "Profile", sub: "Your academic snapshot at a glance." },
}

function AppContent() {
  const {
    conceptsLive,
    conceptsLiveById,
    selectedId,
    setSelectedId,
    viewRef,
    refreshId,
    setRefreshId,
    handleReviewed,
    retentionOverrides,
    activities,
    notifications,
    goToConcept,
  } = useApp()

  // ── Graph visualization filter state local to knowledge map ──
  const [hoveredId, setHoveredId] = useState(null)
  const [semesterFilter, setSemesterFilter] = useState("all")
  const [subjectFilter, setSubjectFilter] = useState("all")
  const [showPrerequisites, setShowPrerequisites] = useState(true)
  const [showRelated, setShowRelated] = useState(true)

  // ── In-map search overlay and mobile navigation state ──
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  // /notes/:noteId uses the /notes pageMeta
  const pageMeta =
    PAGE_META[location.pathname] ||
    (location.pathname.startsWith("/notes") ? PAGE_META["/notes"] : PAGE_META["/dashboard"])

  const handleOpenSearch = useCallback(() => {
    if (location.pathname === "/knowledge") {
      setSearchOpen((o) => !o)
    } else if (location.pathname === "/search") {
      const searchInput = document.querySelector(".notes-search")
      if (searchInput) {
        searchInput.focus()
        searchInput.select?.()
      }
    } else {
      navigate("/search")
    }
  }, [location.pathname, navigate])

  // Global ⌘K / Ctrl+K keyboard shortcut:
  // On knowledge map, toggles in-map search overlay.
  // On search page, focuses and selects search input.
  // Anywhere else, navigates to the dedicated /search page.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        handleOpenSearch()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [handleOpenSearch])

  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  // The landing page renders standalone, outside the app frame.
  if (location.pathname === "/") {
    return <LandingPage />
  }

  return (
    <div className={`app${mobileNavOpen ? " nav-open" : ""}`}>
      {mobileNavOpen && <div className="sidebar-backdrop" onClick={() => setMobileNavOpen(false)} />}

      <Sidebar
        active={location.pathname}
        onNavigate={(path) => {
          navigate(path)
          setMobileNavOpen(false)
        }}
      />

      <main className="main">
        <TopHeader
          meta={pageMeta}
          onOpenSearch={handleOpenSearch}
          onToggleNav={() => setMobileNavOpen((o) => !o)}
          notifications={notifications}
        />

        {/* One Suspense boundary for every lazy page; shows a fallback while its chunk loads */}
        <Suspense fallback={<div className="page-loading" role="status">Loading page…</div>}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/knowledge"
            element={
              <KnowledgeMapPage
                conceptsLive={conceptsLive}
                conceptsLiveById={conceptsLiveById}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                hoveredId={hoveredId}
                setHoveredId={setHoveredId}
                semesterFilter={semesterFilter}
                setSemesterFilter={setSemesterFilter}
                subjectFilter={subjectFilter}
                setSubjectFilter={setSubjectFilter}
                showPrerequisites={showPrerequisites}
                setShowPrerequisites={setShowPrerequisites}
                showRelated={showRelated}
                setShowRelated={setShowRelated}
                searchOpen={searchOpen}
                setSearchOpen={setSearchOpen}
                viewRef={viewRef}
                onRefresh={setRefreshId}
              />
            }
          />
          <Route
            path="/memory"
            element={
              <KnowledgeHealth
                conceptsLive={conceptsLive}
                activities={activities}
                onSelectConcept={goToConcept}
                onRefresh={setRefreshId}
                onOpenSubject={(subjectId) => {
                  setSemesterFilter("all")
                  setSubjectFilter(subjectId)
                  navigate("/knowledge")
                }}
              />
            }
          />

          {/* nested routes: /notes shows the list, /notes/:noteId shows one note */}
          <Route
  path="/notes"
  element={
    <Suspense fallback={<div className="page-loading">Loading notes...</div>}>
      <Outlet />
    </Suspense>
  }
>
  <Route index element={<NotesPage />} />
  <Route path=":noteId" element={<NoteDetailPage />} />
</Route>

          <Route
            path="/subjects"
            element={
              <SubjectsPage
                conceptsLive={conceptsLive}
                onOpenSubject={(subjectId) => {
                  setSemesterFilter("all")
                  setSubjectFilter(subjectId)
                  navigate("/knowledge")
                }}
              />
            }
          />
          <Route
            path="/search"
            element={<SearchPage conceptsLiveById={conceptsLiveById} onExplore={goToConcept} />}
          />
          <Route path="/profile" element={<ProfilePage conceptsLive={conceptsLive} />} />

          {/* compatibility redirects */}
          <Route path="/map" element={<Navigate to="/knowledge" replace />} />
          <Route path="/health" element={<Navigate to="/memory" replace />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </Suspense>
      </main>

      {refreshId && (
        <RefreshModal
          concept={conceptsById[refreshId]}
          retention={retentionOverrides[refreshId] ?? conceptsById[refreshId]?.retention ?? 50}
          onClose={() => setRefreshId(null)}
          onReviewed={handleReviewed}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
