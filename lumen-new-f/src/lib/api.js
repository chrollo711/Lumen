// FastAPI backend client. Set VITE_API_URL in .env for production.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function uploadCSV(file) {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch(`${BASE}/analyze`, { method: 'POST', body: fd })
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
  return res.json()
}

export async function fetchSummary() {
  const res = await fetch(`${BASE}/summary`)
  if (!res.ok) throw new Error('Failed to load summary')
  return res.json()
}

export async function fetchAnalytics() {
  const res = await fetch(`${BASE}/analytics`)
  if (!res.ok) throw new Error('Failed to load analytics')
  return res.json()
}
