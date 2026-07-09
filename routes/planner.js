import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiStudyPlan } from '../utils/ai.js'

const router = Router()

// POST /api/planner/generate
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { topic, examDate, hoursPerDay = 2 } = req.body
    if (!topic || !examDate) return res.status(400).json({ error: 'Topic and exam date are required' })

    const today = new Date()
    const exam = new Date(examDate)
    const days = Math.max(1, Math.ceil((exam - today) / (1000 * 60 * 60 * 24)))

    const plan = await aiStudyPlan(topic, Math.min(days, 30), hoursPerDay)
    res.json({ plan, daysUntilExam: days })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
