import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { existsSync } from 'fs'

import authRouter       from './routes/auth.js'
import uploadRouter     from './routes/upload.js'
import chatRouter       from './routes/chat.js'
import summaryRouter    from './routes/summary.js'
import flashcardsRouter from './routes/flashcards.js'
import quizRouter       from './routes/quiz.js'
import analyticsRouter  from './routes/analytics.js'
import plannerRouter    from './routes/planner.js'
import ocrRouter        from './routes/ocr.js'
import mentorRouter     from './routes/mentor.js'
import gamificationRouter from './routes/gamification.js'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const app  = express()
const PORT = process.env.PORT || 5000

// ── Middleware ────────────────────────────────────────────────
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use('/uploads', express.static(join(__dirname, 'uploads')))

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',       authRouter)
app.use('/api/upload',     uploadRouter)
app.use('/api/chat',       chatRouter)
app.use('/api/summary',    summaryRouter)
app.use('/api/flashcards', flashcardsRouter)
app.use('/api/quiz',       quizRouter)
app.use('/api/analytics',  analyticsRouter)
app.use('/api/planner',    plannerRouter)
app.use('/api/ocr',        ocrRouter)
app.use('/api/mentor',     mentorRouter)
app.use('/api/gamification', gamificationRouter)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '6.0.0', timestamp: new Date().toISOString() })
})

// ── Serve React Frontend ──────────────────────────────────────
const distPath = join(__dirname, 'dist')
if (existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('*', (_req, res) => res.sendFile(join(distPath, 'index.html')))
} else {
  app.get('/', (_req, res) => res.json({
    message: '🎓 AcademIQ API is running',
    hint: 'Run "npm run build" first to serve the frontend',
    health: '/api/health'
  }))
}

// ── Error Handler ─────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`🚀 AcademIQ running → http://localhost:${PORT}`)
  if (!existsSync(distPath)) console.warn(`⚠️  No dist/ yet — run: npm run build`)
  if (!process.env.OPENROUTER_API_KEY)
  console.warn('⚠️ No OPENROUTER_API_KEY — AI uses fallback responses')
})