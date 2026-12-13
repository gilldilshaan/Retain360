// Third-party REST API: Wikipedia page summaries (free, no API key, CORS enabled).
// Docs: https://en.wikipedia.org/api/rest_v1/
const WIKI_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary/"

/**
 * Fetch a short summary for a concept name.
 * Returns { title, extract, url } or null when Wikipedia has no page (404 = "empty" state).
 * Throws an Error for network / server problems so the UI can show a retry button.
 */
export async function fetchConceptSummary(name, { signal } = {}) {
  const response = await fetch(WIKI_SUMMARY_URL + encodeURIComponent(name.trim()), {
    signal,
    headers: { Accept: "application/json" },
  })

  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Wikipedia request failed (${response.status})`)

  const { title, extract, type, content_urls } = await response.json()
  // A "disambiguation" page is a list of meanings, not a useful summary -> treat as empty
  if (type === "disambiguation" || !extract) return null

  return { title, extract, url: content_urls?.desktop?.page }
}
