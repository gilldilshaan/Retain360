import React, { useEffect, useMemo, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { MapIcon, MemoryIcon, NotesIcon, SearchIcon } from "./Icons.jsx"
import { concepts } from "../data/concepts.js"
import { subjects } from "../data/subjects.js"

// Premium editorial landing page for Retain360.
// Uses an IntersectionObserver to reveal [data-reveal] elements smoothly on scroll.
export default function LandingPage() {
  const navigate = useNavigate()
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const targets = root.querySelectorAll("[data-reveal]")

    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("in"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Real numbers derived from the same dataset used across the app
  const stats = useMemo(() => {
    const avgRetention = concepts.length
      ? Math.round(concepts.reduce((sum, c) => sum + c.retention, 0) / concepts.length)
      : 0
    return [
      { value: concepts.length, label: "Connected concepts" },
      { value: subjects.length, label: "Subjects mapped" },
      { value: 4, label: "Semesters bridged" },
      { value: `${avgRetention}%`, label: "Average retention" },
    ]
  }, [])

  // Live per-semester retention bars for the Knowledge Health bento preview
  const semesterHealth = useMemo(
    () =>
      [1, 2, 3, 4].map((sem) => {
        const list = concepts.filter((c) => c.semester === sem)
        const avg = list.length
          ? Math.round(list.reduce((sum, c) => sum + c.retention, 0) / list.length)
          : 0
        return { sem, avg }
      }),
    []
  )

  return (
    <div className="landing" ref={rootRef}>
      {/* ── floating pill nav ── */}
      <header className="lnav">
        <button
          type="button"
          className="lnav-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <span className="brand-mark">
            <MapIcon width={17} height={17} />
          </span>
          <span className="brand-name">RETAIN360</span>
        </button>

        <nav className="lnav-links" aria-label="Landing sections">
          <a href="#product">Product</a>
          <a href="#workflow">How it works</a>
          <a href="#thesis">Why</a>
        </nav>

        <div className="lnav-actions">
          <button type="button" className="lnav-ghost" onClick={() => navigate("/dashboard")}>
            Open App
          </button>
          <button type="button" className="btn btn-primary lnav-cta" onClick={() => navigate("/knowledge")}>
            Launch Map
            <span className="btn-orb" aria-hidden="true">→</span>
          </button>
        </div>
      </header>

      <main>
        {/* ── hero ── */}
        <section className="hero">
          <span className="eyebrow-pill in" data-reveal style={{ "--reveal-delay": "0ms" }}>
            <span className="eyebrow-dot" aria-hidden="true" />
            Academic Knowledge Web
          </span>

          <h1 className="hero-title serif in" data-reveal style={{ "--reveal-delay": "60ms" }}>
            What you learned in 1st year
            <br />
            shouldn&rsquo;t disappear <em>by 4th.</em>
          </h1>

          <p className="hero-sub in" data-reveal style={{ "--reveal-delay": "120ms" }}>
            Every concept in your degree, connected on one living map — from first-year Matrices
            to final-year Deep Learning, with retention tracking built right in.
          </p>

          <div className="hero-ctas in" data-reveal style={{ "--reveal-delay": "180ms" }}>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate("/knowledge")}>
              Launch Map
              <span className="btn-orb" aria-hidden="true">→</span>
            </button>
            <a className="btn btn-outline btn-lg" href="#workflow">
              See how it works
            </a>
          </div>

          <figure className="hero-demo in" data-reveal style={{ "--reveal-delay": "240ms" }}>
            <div className="specimen-bar">
              <span className="specimen-title">
                <span className="specimen-dot" aria-hidden="true" />
                KNOWLEDGE LINEAGE · SPECIMEN 04
              </span>
              <button
                type="button"
                className="specimen-action"
                onClick={() => navigate("/knowledge")}
              >
                Explore live graph <span>→</span>
              </button>
            </div>

            <div className="specimen-canvas">
              <img
                src="/knowledge-chain.svg"
                alt="A concept chain lighting up across semesters from Functions and Matrix Multiplication to Neural Networks and Deep Learning"
              />
            </div>

            <figcaption className="specimen-foot">
              <span className="specimen-legend">
                <span><i className="leg-dot strong" />Strong ≥ 75%</span>
                <span><i className="leg-dot fading" />Fading &lt; 60%</span>
                <span><i className="leg-dot active" />Selected lineage</span>
              </span>
              <span className="specimen-meta">4 SEMESTERS · 1 UNBROKEN CHAIN</span>
            </figcaption>
          </figure>
        </section>

        {/* ── stats ledger band ── */}
        <section className="statband" data-reveal aria-label="Retain360 in numbers">
          {stats.map((s) => (
            <div key={s.label} className="statband-item">
              <span className="statband-value serif">{s.value}</span>
              <span className="statband-label">{s.label}</span>
            </div>
          ))}
        </section>

        {/* ── product bento ── */}
        <section id="product" className="feature-head" data-reveal>
          <span className="micro">Inside the workspace</span>
          <h2 className="section-title serif">One map for everything you&rsquo;ve learned</h2>
          <p className="section-sub">
            Built like an academic field notebook: connect prerequisites across years, catch fading
            foundations early, and jump straight to the note that explains them.
          </p>
        </section>

        <section className="bento" aria-label="Product capabilities">
          <article className="bento-card span-7 tall" data-reveal>
            <div className="bento-map-stage">
              <MiniMap />
            </div>
            <div className="bento-copy">
              <span className="micro">Interactive Graph</span>
              <h3 className="serif">The Knowledge Map</h3>
              <p>
                Every concept is a node. Select Neural Networks and watch Matrices, Derivatives and
                Probability glow behind it — while everything unrelated fades away.
              </p>
              <button type="button" className="bento-link" onClick={() => navigate("/knowledge")}>
                Open Knowledge Web <span>→</span>
              </button>
            </div>
          </article>

          <article className="bento-card span-5 tinted" data-reveal>
            <span className="micro section-label">Signature</span>
            <h3 className="serif">Knowledge Lineage</h3>
            <div className="lineage-mini" aria-hidden="true">
              <span className="lm-sem">SEM 1</span>
              <span className="lm-node">Matrices</span>
              <span className="lm-arrow">↓</span>
              <span className="lm-node">Matrix Multiplication</span>
              <span className="lm-arrow">↓</span>
              <span className="lm-sem">SEM 3</span>
              <span className="lm-node current">Neural Networks</span>
              <span className="lm-arrow">↓</span>
              <span className="lm-sem">SEM 4</span>
              <span className="lm-node">Deep Learning</span>
            </div>
            <p>Four concepts. Three semesters. One unbroken chain.</p>
          </article>

          <article className="bento-card span-5" data-reveal>
            <span className="micro section-label">Retention</span>
            <h3 className="serif">Know what&rsquo;s fading</h3>
            <div className="debt-mini" aria-hidden="true">
              <span className="dm-label">Matrix Multiplication</span>
              <span className="dm-pct">42%</span>
              <span className="dm-bar">
                <i style={{ width: "42%" }} />
              </span>
              <span className="dm-arrow">→ after 2-min refresh</span>
              <span className="dm-pct good">56%</span>
              <span className="dm-bar strong">
                <i style={{ width: "56%" }} />
              </span>
            </div>
            <p>
              Weak prerequisites raise a debt flag — refresh them before they sink what&rsquo;s
              built on top.
            </p>
          </article>

          <article className="bento-card span-7 wide" data-reveal>
            <div className="wide-copy">
              <span className="micro">Command Search</span>
              <h3 className="serif">Everything is one keystroke away</h3>
              <p>
                Search any concept, jump straight onto the map, or open the exact note that explains
                it.
              </p>
            </div>
            <div className="kbd-panel" aria-hidden="true">
              <div className="kbd-row">
                <span className="kbd-demo">
                  <SearchIcon width={14} height={14} /> neural
                </span>
                <span className="kbd-key">⌘K</span>
              </div>
              <div className="kbd-result">
                <span className="kbd-result-dot" />
                <span className="kbd-result-name">Neural Networks</span>
                <span className="kbd-result-meta">SEM 3 · AI &amp; ML · 81%</span>
              </div>
            </div>
          </article>

          <article className="bento-card span-6" data-reveal>
            <div className="bento-card-top">
              <span className="bento-icon-box" aria-hidden="true">
                <MemoryIcon width={18} height={18} />
              </span>
              <span className="micro">Memory</span>
            </div>
            <h3 className="serif">Knowledge Health</h3>
            <p>A living average of how much of your degree you still actually hold.</p>
            <div className="health-mini" aria-hidden="true">
              {semesterHealth.map((item) => (
                <div key={item.sem} className="hm-col">
                  <div className="hm-track">
                    <span className="hm-fill" style={{ height: `${item.avg}%` }} />
                  </div>
                  <span className="hm-label">S{item.sem}</span>
                </div>
              ))}
            </div>
            <button type="button" className="bento-link" onClick={() => navigate("/memory")}>
              Check memory health <span>→</span>
            </button>
          </article>

          <article className="bento-card span-6" data-reveal>
            <div className="bento-card-top">
              <span className="bento-icon-box" aria-hidden="true">
                <NotesIcon width={18} height={18} />
              </span>
              <span className="micro">Library</span>
            </div>
            <h3 className="serif">Notes that find you</h3>
            <p>Filter by semester, subject or type — results land you on the concept itself.</p>
            <div className="notes-mini-tags" aria-hidden="true">
              <span className="nm-tag active">SEM 3</span>
              <span className="nm-tag">Linear Algebra</span>
              <span className="nm-tag">PDF</span>
              <span className="nm-tag">Pinned</span>
            </div>
            <button type="button" className="bento-link" onClick={() => navigate("/notes")}>
              Browse notes library <span>→</span>
            </button>
          </article>
        </section>

        {/* ── workflow ── */}
        <section id="workflow" className="feature-head" data-reveal>
          <span className="micro">Study rhythm</span>
          <h2 className="section-title serif">Three steps, every study session</h2>
        </section>

        <ol className="steps">
          <li data-reveal>
            <div className="step-head">
              <span className="step-num serif">01</span>
              <span className="step-tag">Locate</span>
            </div>
            <h3>Select a concept</h3>
            <p>Search with ⌘K or click any node on the map — keyboard friendly throughout.</p>
          </li>
          <li data-reveal>
            <div className="step-head">
              <span className="step-num serif">02</span>
              <span className="step-tag">Trace</span>
            </div>
            <h3>See the connections</h3>
            <p>Prerequisites light up backwards through the years, downstream uses forward.</p>
          </li>
          <li data-reveal>
            <div className="step-head">
              <span className="step-num serif">03</span>
              <span className="step-tag">Reinforce</span>
            </div>
            <h3>Refresh what faded</h3>
            <p>A two-minute review updates retention — and the whole map updates with it.</p>
          </li>
        </ol>

        {/* ── thesis band ── */}
        <section id="thesis" className="thesis" data-reveal>
          <span className="thesis-kicker">The Retain360 Thesis</span>
          <p className="thesis-quote serif">
            &ldquo;Concepts learned years apart
            <br />
            were always connected.&rdquo;
          </p>
          <p className="thesis-sub">Retain360 just draws the lines.</p>
          <div className="thesis-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate("/dashboard")}>
              Open App
              <span className="btn-orb" aria-hidden="true">→</span>
            </button>
            <button type="button" className="btn thesis-secondary btn-lg" onClick={() => navigate("/knowledge")}>
              Launch Knowledge Map
            </button>
          </div>
        </section>
      </main>

      {/* ── footer ── */}
      <footer className="lfoot">
        <div className="lfoot-left">
          <span className="brand-name">RETAIN360</span>
          <span className="micro">Academic Knowledge Web · Team Retain360 · B.Tech CSE — AI &amp; ML</span>
        </div>
        <nav className="lfoot-links" aria-label="App quick links">
          <button type="button" onClick={() => navigate("/dashboard")}>Dashboard</button>
          <button type="button" onClick={() => navigate("/knowledge")}>Knowledge Web</button>
          <button type="button" onClick={() => navigate("/notes")}>My Notes</button>
          <button type="button" onClick={() => navigate("/search")}>Search</button>
        </nav>
      </footer>
    </div>
  )
}

/* Small static illustration of the graph for the bento — pure SVG. */
function MiniMap() {
  return (
    <svg className="minimap" viewBox="0 0 320 190" aria-hidden="true">
      <g stroke="#798165" strokeWidth="1.4" opacity="0.6">
        <line x1="60" y1="45" x2="140" y2="95" />
        <line x1="70" y1="145" x2="140" y2="95" />
        <line x1="140" y1="95" x2="230" y2="60" />
        <line x1="140" y1="95" x2="235" y2="135" strokeDasharray="4 4" />
      </g>
      <circle cx="140" cy="95" r="32" fill="none" stroke="#798165" strokeOpacity="0.24" strokeDasharray="3 3" />
      <g fontSize="9.5" fontWeight="600" fill="#2C2725">
        <circle cx="60" cy="45" r="18" fill="#F6EFDC" stroke="#2C2725" strokeOpacity="0.25" />
        <text x="60" y="48" textAnchor="middle">Calc</text>
        <circle cx="70" cy="145" r="22" fill="#F6EFDC" stroke="#2C2725" strokeOpacity="0.25" />
        <text x="70" y="148" textAnchor="middle">Matrices</text>
        <circle cx="140" cy="95" r="24" fill="#798165" stroke="#5F6750" strokeWidth="1.6" />
        <text x="140" y="98" textAnchor="middle" fill="#F6EFDC">ML</text>
        <circle cx="230" cy="60" r="19" fill="#F6EFDC" stroke="#2C2725" strokeOpacity="0.25" />
        <text x="230" y="63" textAnchor="middle">NN</text>
        <circle cx="235" cy="135" r="17" fill="#F6EFDC" stroke="#2C2725" strokeOpacity="0.25" />
        <text x="235" y="138" textAnchor="middle">SQL</text>
      </g>
    </svg>
  )
}
