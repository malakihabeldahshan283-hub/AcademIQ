import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiMentorAnalysis } from '../utils/ai.js'
import { getQuizResults, getUserFiles, getStudyHours } from '../db/index.js'

const router = Router()

// GET /api/mentor/analysis
router.get('/analysis', authMiddleware, async (req, res) => {
  try {
    const quizResults = getQuizResults(req.user.id)
    const files = getUserFiles(req.user.id)
    const studyHours = getStudyHours(req.user.id)

    const thisWeekHours = studyHours
      .filter(s => {
        const d = new Date(s.date)
        const now = new Date()
        const diff = (now - d) / (1000 * 60 * 60 * 24)
        return diff <= 7
      })
      .reduce((sum, s) => sum + s.hours, 0)

    const quizAvg = quizResults.length
      ? Math.round(quizResults.reduce((s, r) => s + r.percentage, 0) / quizResults.length)
      : 0

    const userData = {
      xp: req.user.xp || 0,
      quizAvg,
      studyHours: parseFloat(thisWeekHours.toFixed(1)),
      filesCount: files.length
    }

    const advice = await aiMentorAnalysis(userData)

    res.json({
      advice,
      stats: userData,
      badges: getBadges(userData),
      nextGoal: getNextGoal(userData)
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

function getBadges(data) {
  const badges = []
  if (data.xp >= 100) badges.push({ name: 'First Level', emoji: '🎯', earned: true })
  if (data.xp >= 500) badges.push({ name: 'Knowledge Seeker', emoji: '📚', earned: true })
  if (data.filesCount >= 5) badges.push({ name: 'File Master', emoji: '📁', earned: true })
  if (data.quizAvg >= 80) badges.push({ name: 'Quiz Champion', emoji: '🏆', earned: true })
  if (data.studyHours >= 10) badges.push({ name: 'Study Marathon', emoji: '⏱️', earned: true })
  if (badges.length === 0) badges.push({ name: 'Getting Started', emoji: '🌱', earned: true })
  return badges
}

function getNextGoal(data) {
  if (data.xp < 100) return `Earn ${100 - data.xp} more XP to reach Level 1`
  const nextLevel = (Math.floor(data.xp / 100) + 1) * 100
  return `Earn ${nextLevel - data.xp} more XP to reach Level ${Math.floor(data.xp / 100) + 1}`
}

export default router
