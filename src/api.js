// AcademIQ API Client
// In production: frontend is served by the same Express server → /api resolves correctly
// In dev:        Vite proxy forwards /api → localhost:5000
const BASE = '/api'

function getToken() {
  return localStorage.getItem('aqToken')
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  const data = await res.json()

  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`)
  return data
}

// ─── Auth ───
export const auth = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  register: (name, email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),

  me: () => request('/auth/me'),

  addXP: (amount) =>
    request('/auth/xp', { method: 'POST', body: JSON.stringify({ amount }) }),

  leaderboard: () => request('/auth/leaderboard'),
}

// ─── Upload ───
export const uploads = {
  upload: async (file) => {
    const token = getToken()
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${BASE}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Upload failed')
    return data
  },

  list: () => request('/upload'),
}

// ─── Chat ───
export const chat = {
  send: (message, history = []) =>
    request('/chat', { method: 'POST', body: JSON.stringify({ message, history }) }),

  history: () => request('/chat/history'),
}

// ─── Summary ───
export const summary = {
  generate: (text) =>
    request('/summary', { method: 'POST', body: JSON.stringify({ text }) }),

  fromFile: (fileId) =>
    request('/summary/file', { method: 'POST', body: JSON.stringify({ fileId }) }),
}

// ─── Flashcards ───
export const flashcards = {
  list: () => request('/flashcards'),

  generate: (text, count = 8) =>
    request('/flashcards/generate', { method: 'POST', body: JSON.stringify({ text, count }) }),

  generateFromFile: (fileId, count = 8) =>
    request('/flashcards/generate/file', { method: 'POST', body: JSON.stringify({ fileId, count }) }),

  delete: (id) => request(`/flashcards/${id}`, { method: 'DELETE' }),

  clear: () => request('/flashcards', { method: 'DELETE' }),
}

// ─── Quiz ───
export const quiz = {
  generate: (text, count = 5, type = 'mixed') =>
    request('/quiz/generate', { method: 'POST', body: JSON.stringify({ text, count, type }) }),

  generateFromFile: (fileId, count = 5, type = 'mixed') =>
    request('/quiz/generate/file', { method: 'POST', body: JSON.stringify({ fileId, count, type }) }),

  saveResult: (score, total, topic, timeTaken) =>
    request('/quiz/result', { method: 'POST', body: JSON.stringify({ score, total, topic, timeTaken }) }),

  results: () => request('/quiz/results'),
}

// ─── Analytics ───
export const analytics = {
  dashboard: () => request('/analytics/dashboard'),

  logStudySession: (hours, date) =>
    request('/analytics/study-session', { method: 'POST', body: JSON.stringify({ hours, date }) }),
}

// ─── Planner ───
export const planner = {
  generate: (topic, examDate, hoursPerDay = 2) =>
    request('/planner/generate', { method: 'POST', body: JSON.stringify({ topic, examDate, hoursPerDay }) }),
}

// ─── OCR ───
export const ocr = {
  extract: async (imageFile) => {
    const token = getToken()
    const form = new FormData()
    form.append('image', imageFile)
    const res = await fetch(`${BASE}/ocr`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'OCR failed')
    return data
  }
}

// ─── Mentor ───
export const mentor = {
  analysis: () => request('/mentor/analysis'),
}

// ─── Gamification ───
export const gamification = {
  stats: () => request('/gamification'),
}