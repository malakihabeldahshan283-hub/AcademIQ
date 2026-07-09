import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { addStudyHours, getStudyHours, getQuizResults, getUserFiles } from '../db/index.js'

const router = Router()

// POST /api/analytics/study-session — log study time
router.post('/study-session', authMiddleware, (req, res) => {
  try {
    const { hours, date } = req.body
    if (!hours || hours <= 0) return res.status(400).json({ error: 'Invalid hours' })
    addStudyHours(req.user.id, hours, date || new Date().toISOString().split('T')[0])
    res.json({ message: 'Study session logged' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/analytics/dashboard
router.get('/dashboard', authMiddleware, (req, res) => {
  try {
    const studyData = getStudyHours(req.user.id)
    const quizResults = getQuizResults(req.user.id)
    const files = getUserFiles(req.user.id)

    // Weekly study hours (last 7 days)
    const today = new Date()
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const weekly = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today)
      d.setDate(today.getDate() - (6 - i))
      const dateStr = d.toISOString().split('T')[0]
      const dayName = days[d.getDay()]
      const hours = studyData
        .filter(s => s.date === dateStr)
        .reduce((sum, s) => sum + s.hours, 0)
      return { day: dayName, hours: parseFloat(hours.toFixed(1)) }
    })

    // Quiz performance over time
    const quizHistory = quizResults.slice(-10).map(r => ({
      date: r.date.split('T')[0],
      score: r.percentage,
      topic: r.topic
    }))

    const totalHours = studyData.reduce((s, d) => s + d.hours, 0)
    const avgQuizScore = quizResults.length
      ? Math.round(quizResults.reduce((s, r) => s + r.percentage, 0) / quizResults.length)
      : 0

    res.json({
      stats: {
        totalStudyHours: parseFloat(totalHours.toFixed(1)),
        filesUploaded: files.length,
        quizzesTaken: quizResults.length,
        avgQuizScore,
        currentXP: req.user.xp || 0,
        level: Math.floor((req.user.xp || 0) / 100)
      },
      weekly,
      quizHistory,
      subjectBreakdown: [
        { name: 'Uploaded Files', value: files.length },
        { name: 'Quizzes Taken', value: quizResults.length },
        { name: 'Study Sessions', value: studyData.length }
      ]
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
