<div align="center">

<img src="docs/knowledge-chain.svg" alt="Retain360 — a concept chain lighting up across semesters" width="880"/>

# Retain360

### **Your degree isn't a checklist of forgotten semesters — it's one connected web.**

*What you learned in 1st year shouldn't quietly evaporate by 4th.*

<br/>

[![React](https://img.shields.io/badge/React-18-2C2725?style=for-the-badge&logo=react&logoColor=F1E4CC)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-798165?style=for-the-badge&logo=vite&logoColor=F1E4CC)](https://vitejs.dev)
[![React Router](https://img.shields.io/badge/Router-v7-2C2725?style=for-the-badge&logo=reactrouter&logoColor=F1E4CC)](https://reactrouter.com)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-798165?style=for-the-badge&logo=redux&logoColor=F1E4CC)](https://redux-toolkit.js.org)
[![Vitest](https://img.shields.io/badge/Tests-68_Passing-5F6750?style=for-the-badge&logo=vitest&logoColor=F1E4CC)](#testing)
[![License](https://img.shields.io/badge/License-MIT-2C2725?style=for-the-badge)](LICENSE)

<br/>

[The Idea](#-the-idea) · [Quick Start](#-quick-start) · [60-Second Demo](#-60-second-demo-script) · [Features](#-feature-tour) · [Architecture](#-architecture) · [Viva Prep](#-viva-prep)

</div>

---

## 🧠 The Idea

Universities teach in neat, sealed semester boxes. You pass **Matrices** in Sem 1, pack it away, and two years later **Neural Networks** wonders why nobody remembers matrix multiplication.

**Retain360 draws the lines between those boxes:**

> `Matrices (SEM 1)` → `Matrix Multiplication (SEM 1)` → `Neural Networks (SEM 3)` → `Deep Learning (SEM 4)`
>
> *Four concepts. Three semesters. One unbroken chain of knowledge.*

Click any concept on the map and two things happen at once:
1. **Everything it was built on** (ancestors) and **everything it unlocks** (descendants) lights up across semesters — while unrelated topics dim out of the way.
2. **Knowledge Debt** flags any prerequisite whose retention dropped below `50%`, so you fix weak foundations *before* they topple what's built on top.

---

## ✨ Feature Tour

| Surface | Route | What you can do there |
|---|---|---|
| **Landing Showcase** | `/` | Editorial front door with live dataset stats, animated chain specimen, per-semester health bars & quick launch |
| **Dashboard** | `/dashboard` | Personal study pulse: Knowledge Health meter, Today's Focus, smart revision tabs, activity feed & notifications |
| **Knowledge Web** | `/knowledge` | Interactive 36-concept map with drag-pan, cursor/pinch zoom, semester & subject filters, bookmark/master toggles & inspector |
| **Memory Health** | `/memory` | Visual retention breakdown across Strong (`>=75%`), Steady (`55–74%`), and Fading (`<55%`) concepts |
| **My Notes** | `/notes` | Masonry paper-card library with live search, 4-way filters, pins, slide-over drawer, full note pages & REST persistence |
| **Subjects** | `/subjects` | Browse all 8 subjects across 4 semesters and jump straight into a pre-filtered Knowledge Web |
| **Global Search** | `/search` | Instant `⌘K` / URL-synced (`?q=`) concept & notes search with live Wikipedia quick-reference cards |
| **Profile** | `/profile` | Student academic snapshot and per-subject strength overview |

> 📚 **Notes deep-dive:** See [docs/NOTES_MODULE.md](docs/NOTES_MODULE.md) for the Notes architecture, hooks, form validation, and REST sync details.

---

## 🚀 Quick Start

### 1. Run the Frontend

```bash
git clone https://github.com/gilldilshaan/Retain360.git
cd Retain360
npm install
npm run dev        # → http://localhost:5173
```

### 2. Optional: Run the Notes Backend

The Notes library works out of the box with local sample data + `localStorage`, or connects to the Express 5 + MySQL API in [`backend/`](backend):

```bash
cd backend
npm install
node server.js     # → http://localhost:5001 (override with VITE_API_URL)
```

Copy `.env.example` if you want to point `VITE_API_URL` at a custom backend URL.

---

## 🧪 Testing

Tested with **Vitest + React Testing Library** in a `jsdom` environment — **9 test files, 68 tests**:

```bash
npm test           # watch mode while building
npm run test:run   # single CI pass
```

<details>
<summary><b>See all 9 test suites</b></summary>

| Test file | Focus |
|---|---|
| [`src/data/__tests__/graphLogic.test.js`](src/data/__tests__/graphLogic.test.js) | Directional `relatedChainIds`, edge integrity, `findDebt`, `buildLineage` |
| [`src/components/__tests__/KnowledgeGraph.test.jsx`](src/components/__tests__/KnowledgeGraph.test.jsx) | Node rendering, selection, chain dimming/highlighting, `aria-pressed`, `RetentionIndicator` meter |
| [`src/components/__tests__/Dashboard.test.jsx`](src/components/__tests__/Dashboard.test.jsx) | Live stats, revision tabs (`aria-selected`), navigation, NaN guard |
| [`src/components/__tests__/SearchPage.test.jsx`](src/components/__tests__/SearchPage.test.jsx) | Controlled search, debounce timing, `?q=` URL sync, empty state, filter reset |
| [`src/components/search/__tests__/ConceptSummary.test.jsx`](src/components/search/__tests__/ConceptSummary.test.jsx) | Wikipedia REST API states: loading, success, 404 empty, error + retry |
| [`src/context/__tests__/AppContext.test.jsx`](src/context/__tests__/AppContext.test.jsx) | `deriveStatus`, provider guard, `+14` review cap at `100`, `goToConcept` |
| [`src/components/notes/__tests__/NoteEditor.test.jsx`](src/components/notes/__tests__/NoteEditor.test.jsx) | Markdown/content editor behavior |
| [`src/components/notes/__tests__/NoteFormModal.test.jsx`](src/components/notes/__tests__/NoteFormModal.test.jsx) | Validation rules and valid note submission |
| [`src/components/notes/__tests__/validation.test.js`](src/components/notes/__tests__/validation.test.js) | Note form validation unit checks |

</details>

---

## 🎬 60-Second Demo Script

Every step below runs on real application state — zero pre-recorded tricks:

```mermaid
flowchart LR
    A["Dashboard<br/>Explore Connection"] --> B["Knowledge Web<br/>Neural Networks"]
    B --> C["Lineage Glows<br/>Sem 1 → Sem 4"]
    C --> D["Debt Flagged<br/>Matrix Mult · 42%"]
    D --> E["Quick Refresh<br/>2×2 Example"]
    E --> F["Mark Reviewed<br/>42% → 56%"]
    F --> G["Debt Cleared<br/>Toast + Activity"]
```

| Step | You do | Under the hood |
|:---:|---|---|
| **0** | Open `/` | Editorial landing page reveals sections on scroll via `IntersectionObserver` |
| **1** | Click **Launch Map** | Enters the app shell at `/knowledge` |
| **2** | Or start on `/dashboard` → **Explore in Web** | `goToConcept()` sets `selectedId` and routes to `/knowledge` |
| **3** | Map centers the node | `viewRef.current.focusOn(id)` pans smoothly to the target |
| **4** | Watch the graph react | Unrelated nodes dim; ancestors + descendants light up with flowing edges |
| **5** | Check **Knowledge Debt** | `findDebt()` spots **Matrix Multiplication** at `42%` (`< 50%`) |
| **6** | Click **Quick Refresh** | Opens `RefreshModal` with a worked 2×2 matrix example |
| **7** | Click **Mark as Reviewed** | `retentionOverrides` bumps `42% → 56%`, debt disappears, toast fires, Dashboard activity logs it |

---

## 🕹️ Controls & Interactions

| Input | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Toggle concept search overlay on the map (or jump to `/search`) |
| **Drag** (mouse or touch) | Pan freely across the knowledge canvas |
| **Scroll** / **Pinch** | Cursor-anchored zoom on desktop · two-finger pinch zoom on mobile |
| **Double-click** canvas | Fit the entire 4-semester web into view |
| `Tab` / `Enter` / `Space` | Navigate and select nodes, chips, and lineage steps with keyboard |
| `Esc` | Dismiss search overlay, drawer, or refresh modal |

<details>
<summary><b>How directional lineage highlighting works (<code>relatedChainIds</code>)</b></summary>

Selecting *Neural Networks* doesn't blindly flood-fill across every neighbor (which would light up half the degree). Instead, [`relatedChainIds`](src/data/connections.js) walks `prerequisites` **strictly upward** and `usedIn` **strictly downward** in two independent passes, skipping any missing IDs:

```js
// src/data/connections.js
export function relatedChainIds(id) {
  const seen = new Set([id])

  const walk = (field) => {
    const stack = [id]
    while (stack.length > 0) {
      const current = conceptsById[stack.pop()]
      for (const next of current?.[field] || []) {
        if (conceptsById[next] && !seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      }
    }
  }

  walk("prerequisites") // ancestors
  walk("usedIn")        // descendants
  return seen
}
```

</details>

---

## 🏛️ Architecture

Shared cross-page state lives in **`AppContext`** and the **Redux Toolkit store** (`notesSlice` + `conceptsSlice`), while pages own only local UI filters and modals. Lazy-loaded routes keep the initial bundle lean.

```mermaid
graph TD
    APP["App.jsx + AppContext<br/>selection · retentionOverrides · activities · refreshModal"]
    STORE["Redux Store (store.js)<br/>notesSlice · conceptsSlice"]

    APP -->|"active route"| SB["Sidebar"]
    APP -->|"page metadata"| TH["TopHeader"]

    subgraph routes ["Routes (react-router-dom v7)"]
      L["LandingPage /"]
      D["Dashboard /dashboard"]
      M["KnowledgeMapPage /knowledge"]
      H["KnowledgeHealth /memory"]
      N["NotesPage /notes & :noteId"]
      S["SubjectsPage /subjects"]
      SR["SearchPage /search"]
      P["ProfilePage /profile"]
    end

    APP --> L & D & M & H & N & S & SR & P
    STORE --> M & N

    M --> GT["GraphToolbar"] & GH["GraphHealth"] & KG["KnowledgeGraph"] & CI["ConceptInspector"] & SC["SearchConcepts ⌘K"]
    CI --> RI["RetentionIndicator"] & KL["KnowledgeLineage"] & KD["KnowledgeDebt"]

    style APP fill:#798165,color:#F6EFDC,stroke:#2C2725
    style STORE fill:#5F6750,color:#F6EFDC,stroke:#2C2725
    style M fill:#F1E4CC,stroke:#798165
```

### Data & Styling Layers

<details>
<summary><b>Data files (<code>src/data/</code>) &nbsp;·&nbsp; 36 concepts · 8 subjects · 4 semesters · 14 starter notes</b></summary>

| File | What it provides |
|---|---|
| [`concepts.js`](src/data/concepts.js) | 36 cross-linked concepts with semester, subject, retention & dependency links |
| [`connections.js`](src/data/connections.js) | Deduplicated graph edge builder + directional `relatedChainIds()` |
| [`positions.js`](src/data/positions.js) | Hand-tuned `(x, y)` coordinates aligned into 4 semester columns |
| [`subjects.js`](src/data/subjects.js) | 8 subjects, 4 semester labels, and `subjectOf()` helper |
| [`notes.js`](src/data/notes.js) | Concept-linked quick notes shown in the Inspector & Dashboard |
| [`noteLibrary.js`](src/data/noteLibrary.js) | Starter dataset behind My Notes (`notesSlice` + `localStorage` persistence) |
| [`profile.js`](src/data/profile.js) | Active student profile and current semester metadata |

</details>

<details>
<summary><b>Stylesheets (<code>src/styles/</code>) &nbsp;·&nbsp; 11 surface-scoped CSS files</b></summary>

Imported once in [`src/main.jsx`](src/main.jsx) in cascade order so design tokens always load first:

| File | Owns |
|---|---|
| [`global.css`](src/styles/global.css) | Design tokens, Google Fonts, shadows, spring timing, focus rings |
| [`shell.css`](src/styles/shell.css) | App frame, sidebar, top header, buttons, modal, toast, mobile nav |
| [`knowledge.css`](src/styles/knowledge.css) | Toolbar, health strip, canvas, nodes, edges, inspector, bottom sheet, `⌘K` search |
| [`dashboard.css`](src/styles/dashboard.css) | Dashboard hero, stat cards, Today's Focus panel, lists |
| [`memory.css`](src/styles/memory.css) | Memory / Knowledge Health page |
| [`subjects.css`](src/styles/subjects.css) | Subjects page |
| [`notes.css`](src/styles/notes.css) | Scoped `.nlib` notes masonry grid, filters, slide-over drawer |
| [`notes-extra.css`](src/styles/notes-extra.css) | Note form modal, editor & detail page |
| [`search.css`](src/styles/search.css) | Dedicated `/search` page + Wikipedia summary card |
| [`landing.css`](src/styles/landing.css) | Standalone `/` editorial landing page |
| [`profile.css`](src/styles/profile.css) | Profile page + header profile menu |

</details>

---

## 🎨 Design System

Warm parchment, sage ink, amber alerts, and charcoal type — inspired by an academic field notebook rather than generic dark neon SaaS.

| Swatch | Token / Hex | Role |
|---|---|---|
| 🟨 | `--paper` · `#F1E4CC` | Primary canvas & warm paper backdrop |
| 🍦 | `--paper-soft` · `#F6EEDA` | Elevated cards, inspector & document sheets |
| 🌿 | `--sage` · `#798165` | Active nodes, primary actions, lineage highlights |
| 🌲 | `--sage-deep` · `#5F6750` | Hover states, strong retention, focus contrast |
| 🍯 | `--amber` · `#A97B4F` | Fading retention & knowledge debt cues |
| 🖋️ | `--charcoal` · `#2C2725` | Headings, body copy, hairline borders & icons |

- **Display headings:** `DM Serif Display`
- **Body & UI:** `IBM Plex Sans`
- **Numbers, labels & telemetry:** `IBM Plex Mono`

---

## 📦 Build & Deployment

```bash
npm run build      # production bundle → dist/ (route-level code splitting)
npm run preview    # preview dist/ locally
```

- **Vercel-ready:** [`vercel.json`](vercel.json) rewrites all routes to `index.html` so deep links like `/knowledge`, `/search?q=sql`, or `/notes/3` work directly on refresh.

---

## 🎓 Viva Prep

<details>
<summary><b>Q: Where does state live — Context vs. Redux?</b></summary>

Shared session/map state (`selectedId`, `retentionOverrides`, `activities`, `refreshId`, `goToConcept`) lives in [`AppContext.jsx`](src/context/AppContext.jsx). Persistent user collections — **Notes**, pins, recent searches (`notesSlice`), and concept **bookmarks / mastered IDs** (`conceptsSlice`) — live in the Redux Toolkit store ([`store.js`](src/store/store.js)).
</details>

<details>
<summary><b>Q: How does Dashboard jump straight to a node on Knowledge Web?</b></summary>

`goToConcept(id)` sets `selectedId`, navigates to `/knowledge`, and schedules `viewRef.current?.focusOn(id)` so the canvas pans smoothly to center the target node.
</details>

<details>
<summary><b>Q: Why use a ref (<code>viewRef</code>) for zoom and pan?</b></summary>

`GraphToolbar` and `KnowledgeGraph` are siblings. Keeping `{ s, tx, ty }` inside `KnowledgeGraph` and exposing imperative helpers (`zoomIn`, `zoomOut`, `fit`, `reset`, `focusOn`) via `viewRef` avoids pushing high-frequency pan/zoom transforms up into global React state.
</details>

<details>
<summary><b>Q: What happens the instant you click "Mark as Reviewed"?</b></summary>

`handleReviewed(id)` writes `+14` (capped at `100`) into `retentionOverrides` → `conceptsLive` recomputes via `useMemo` → status updates via `deriveStatus()` → `findDebt()` re-evaluates → the debt card unmounts if retention is now `>= 50%` → toast confirms → a new entry is prepended to `activities` on the Dashboard.
</details>

---

## 🗺️ Roadmap

- [x] Interactive 36-concept Knowledge Web with semester bands & directional lineage
- [x] Concept Inspector with Knowledge Debt alerts & Quick Refresh loop
- [x] Full multi-page router with Dashboard, Memory Health, Subjects, Notes & Profile
- [x] Redux Toolkit store (`notesSlice` + `conceptsSlice`) + Express/MySQL Notes backend
- [x] Wikipedia REST integration on Global Search (`?q=` URL synced)
- [x] Mobile-responsive Knowledge Web (touch pan, two-finger pinch zoom, bottom-sheet inspector)
- [x] 68 automated Vitest + React Testing Library checks
- [ ] Spaced-repetition interval scheduler on top of `retentionOverrides`
- [ ] Export Knowledge Web snapshot as PNG for study groups

---

<div align="center">

**Built with ☕ & curiosity by Team Retain360** · B.Tech CSE (AI & ML)

*If your 1st-year notes ever saved your 4th-year self, you already get why this exists.*

</div>
