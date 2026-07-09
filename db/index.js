// Simple file-based database — replace with MongoDB in production
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dir, 'data.json')

const defaultData = {
  users: [],
  files: [],
  flashcards: {},
  quizResults: {},
  studyHours: {},
  messages: {},
  groups: [],
  leaderboard: []
}

function load() {
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2))
    return { ...defaultData }
  }
  try {
    const parsed = JSON.parse(readFileSync(DB_PATH, 'utf8'))
    // Merge with defaultData so missing keys never cause crashes
    return { ...defaultData, ...parsed }
  } catch {
    return { ...defaultData }
  }
}

function save(data) {
  writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

export function getDB() { return load() }

export function saveDB(data) { save(data) }

export function findUser(id) {
  return load().users.find(u => u.id === id)
}

export function findUserByEmail(email) {
  return load().users.find(u => u.email === email)
}

export function createUser(user) {
  const db = load()
  db.users.push(user)
  save(db)
  return user
}

export function updateUser(id, updates) {
  const db = load()
  const idx = db.users.findIndex(u => u.id === id)
  if (idx === -1) return null
  db.users[idx] = { ...db.users[idx], ...updates }
  save(db)
  return db.users[idx]
}

export function getUserFiles(userId) {
  return load().files.filter(f => f.userId === userId)
}

export function addFile(file) {
  const db = load()
  db.files.push(file)
  save(db)
  return file
}

export function getUserFlashcards(userId) {
  const db = load()
  return db.flashcards[userId] || []
}

export function saveFlashcards(userId, cards) {
  const db = load()
  db.flashcards[userId] = cards
  save(db)
}

export function saveQuizResult(userId, result) {
  const db = load()
  if (!db.quizResults[userId]) db.quizResults[userId] = []
  db.quizResults[userId].push(result)
  save(db)
}

export function getQuizResults(userId) {
  return load().quizResults[userId] || []
}

export function addStudyHours(userId, hours, date) {
  const db = load()
  if (!db.studyHours[userId]) db.studyHours[userId] = []
  db.studyHours[userId].push({ date, hours })
  save(db)
}

export function getStudyHours(userId) {
  return load().studyHours[userId] || []
}

export function getChatHistory(userId) {
  return load().messages[userId] || []
}

export function saveChatMessage(userId, message) {
  const db = load()
  if (!db.messages[userId]) db.messages[userId] = []
  db.messages[userId].push(message)
  // keep last 50 messages per user
  if (db.messages[userId].length > 50) db.messages[userId] = db.messages[userId].slice(-50)
  save(db)
}

export function getLeaderboard() {
  const db = load()
  return db.users
    .map(u => ({ id: u.id, name: u.name, xp: u.xp || 0, level: Math.floor((u.xp || 0) / 100) }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 20)
}
