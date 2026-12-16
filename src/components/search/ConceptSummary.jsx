import React, { useCallback, useEffect, useState } from "react"
import { fetchConceptSummary } from "../../api/wikiApi.js"

/**
 * Shows a Wikipedia summary for the top concept on the Search page.
 * Handles all four async states: loading -> success | empty | error (+ retry).
 */
export default function ConceptSummary({ conceptName }) {
  // status: "loading" | "success" | "empty" | "error"
  const [status, setStatus] = useState("loading")
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState("")
  // bumping this number re-runs the effect -> that is how "Retry" works
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // AbortController cancels the old request if the concept changes before it finishes
    const controller = new AbortController()

    async function load() {
      setStatus("loading")
      setError("")
      try {
        const data = await fetchConceptSummary(conceptName, { signal: controller.signal })
        if (data) {
          setSummary(data)
          setStatus("success")
        } else {
          setSummary(null)
          setStatus("empty")
        }
      } catch (err) {
        if (err.name === "AbortError") return // ignore: we cancelled it on purpose
        setError(err.message || "Something went wrong")
        setStatus("error")
      }
    }

    load()
    return () => controller.abort()
  }, [conceptName, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return (
    <aside className="concept-summary panel-card" aria-live="polite" aria-label={`Quick reference for ${conceptName}`}>
      <span className="micro">Quick reference · Wikipedia</span>

      {status === "loading" && (
        <p className="cs-loading" role="status">
          Loading summary for {conceptName}…
        </p>
      )}

      {status === "success" && summary && (
        <>
          <h3 className="panel-title serif">{summary.title}</h3>
          <p className="cs-extract">{summary.extract}</p>
          {summary.url && (
            <a className="link-btn" href={summary.url} target="_blank" rel="noopener noreferrer">
              Read full article ↗
            </a>
          )}
        </>
      )}

      {status === "empty" && <p className="muted-note">No external summary found for {conceptName}.</p>}

      {status === "error" && (
        <div role="alert" className="cs-error">
          <p>Couldn&rsquo;t load the summary: {error}</p>
          <button type="button" className="btn btn-quiet" onClick={retry}>
            Retry
          </button>
        </div>
      )}
    </aside>
  )
}
