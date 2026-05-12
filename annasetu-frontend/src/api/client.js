const BASE = import.meta.env.VITE_API_BASE || '/annasetu'

async function parse(res) {
  const text = await res.text()
  let json = {}
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    const ct = res.headers.get('content-type') || ''
    const html = text.trimStart().startsWith('<')
    const preview = text.slice(0, 200).replace(/\s+/g, ' ').trim()
    const hint = html
      ? ' Server returned HTML (often 404/503 or wrong API URL). Is Jetty running on :8080 with context /annasetu, and MySQL reachable?'
      : ''
    throw new Error(
      `Invalid server response (HTTP ${res.status}${ct ? `, ${ct}` : ''}).${hint}${preview && !html ? ` Body: ${preview}` : ''}`,
    )
  }
  return { res, json }
}

export async function api(path, options = {}) {
  const headers = { ...options.headers }
  if (options.body && typeof options.body === 'string' && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  })
  const { json } = await parse(res)
  if (!json.success) {
    const msg = json.message || `Error ${res.status}`
    const err = new Error(msg)
    err.status = res.status
    err.payload = json
    throw err
  }
  return json.data
}

export function apiBase() {
  return BASE
}

/** Multipart upload; returns imagePath from API data */
export async function uploadFoodImage(file) {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch(`${BASE}/api/food/upload`, {
    method: 'POST',
    credentials: 'include',
    body: fd,
  })
  const json = await res.json()
  if (!json.success) throw new Error(json.message || 'Upload failed')
  return json.data?.imagePath || ''
}
