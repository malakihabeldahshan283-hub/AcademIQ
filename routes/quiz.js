import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiGenerateQuiz } from '../utils/ai.js'
import { saveQuizResult, getQuizResults, getUserFiles } from '../db/index.js'
import { v4 as uuid } from 'uuid'

const router = Router()

// POST /api/quiz/generate
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { text, count = 5, type = 'mixed' } = req.body
    if (!text?.trim()) return res.status(400).json({ error: 'Text is required' })

    const questions = await aiGenerateQuiz(text, Math.min(count, 20), type)
    res.json({ questions })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/quiz/generate/file
router.post('/generate/file', authMiddleware, async (req, res) => {
  try {
    const { fileId, count = 5, type = 'mixed' } = req.body
    const files = getUserFiles(req.user.id)
    const file = files.find(f => f.id === fileId)
    if (!file?.extractedText) return res.status(404).json({ error: 'File not found or no text' })

    const questions = await aiGenerateQuiz(file.extractedText, count, type)
    res.json({ questions, fileName: file.originalName })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/quiz/result — save quiz result
router.post('/result', authMiddleware, (req, res) => {
  try {
    const { score, total, topic, timeTaken } = req.body
    const result = saveQuizResult(req.user.id, {
      id: uuid(),
      score,
      total,
      percentage: Math.round((score / total) * 100),
      topic: topic || 'General',
      timeTaken,
      date: new Date().toISOString()
    })
    res.json({ message: 'Result saved', result })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/quiz/results
router.get('/results', authMiddleware, (req, res) => {
  const results = getQuizResults(req.user.id)
  const avg = results.length
    ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
    : 0
  res.json({ results, average: avg })
})

export default router
