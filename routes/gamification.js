import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import {
  getUserFiles, getQuizResults, getUserFlashcards,
  getChatHistory, getStudyHours, getLeaderboard
} from '../db/index.js'

const router = Router()

// GET /api/gamification — real badges & achievements computed from user activity
router.get('/', authMiddleware, (req, res) => {
  try {
    const userId = req.user.id
    const files = getUserFiles(userId)
    const quizResults = getQuizResults(userId)
    const flashcardsList = getUserFlashcards(userId)
    const messages = getChatHistory(userId)
    const studyHours = getStudyHours(userId)
    const leaderboard = getLeaderboard()
    const xp = req.user.xp || 0
    const level = Math.floor(xp / 100)

    const totalCorrect = quizResults.reduce((s, r) => s + (r.score || 0), 0)
    const has100 = quizResults.some(r => r.percentage === 100)

    // Most quizzes completed in a single day
    const byDay = {}
    quizResults.forEach(r => {
      const d = (r.date || '').split('T')[0]
      if (!d) return
      byDay[d] = (byDay[d] || 0) + 1
    })
    const maxQuizzesInDay = Object.values(byDay).reduce((m, v) => Math.max(m, v), 0)

    // Consecutive-day study streak (counts back from today or yesterday)
    const dateSet = new Set(studyHours.map(s => s.date))
    let streak = 0
    if (dateSet.size) {
      const cursor = new Date()
      cursor.setHours(0, 0, 0, 0)
      const todayStr = cursor.toISOString().split('T')[0]
      if (!dateSet.has(todayStr)) cursor.setDate(cursor.getDate() - 1)
      while (dateSet.has(cursor.toISOString().split('T')[0])) {
        streak++
        cursor.setDate(cursor.getDate() - 1)
      }
    }

    const isTopScholar = leaderboard.length > 0 && leaderboard[0].id === userId
    const allRounder = files.length > 0 && quizResults.length > 0 && flashcardsList.length > 0 && messages.length > 0

    const badges = [
      { icon: '🔥', name: 'Streak Master', desc: '7-day study streak', earned: streak >= 7, color: 'var(--amber)', current: streak, target: 7, unit: 'days' },
      { icon: '🧠', name: 'Quiz Wizard', desc: 'Score 100% on a quiz', earned: has100, color: 'var(--primary)', current: has100 ? 1 : 0, target: 1, unit: 'perfect score' },
      { icon: '📚', name: 'Bookworm', desc: 'Upload 10 files', earned: files.length >= 10, color: 'var(--secondary)', current: files.length, target: 10, unit: 'files' },
      { icon: '⚡', name: 'Speed Learner', desc: '5 quizzes in a day', earned: maxQuizzesInDay >= 5, color: 'var(--violet)', current: maxQuizzesInDay, target: 5, unit: 'quizzes/day' },
      { icon: '🏆', name: 'Top Scholar', desc: 'Reach #1 on leaderboard', earned: isTopScholar, color: 'var(--amber)', current: isTopScholar ? 1 : 0, target: 1, unit: '#1 rank' },
      { icon: '🎯', name: 'Precision', desc: '50 correct answers', earned: totalCorrect >= 50, color: 'var(--green)', current: totalCorrect, target: 50, unit: 'correct answers' },
      { icon: '🌟', name: 'All-Rounder', desc: 'Use all features', earned: allRounder, color: 'var(--primary)', current: [files.length>0, quizResults.length>0, flashcardsList.length>0, messages.length>0].filter(Boolean).length, target: 4, unit: 'features used' },
      { icon: '💎', name: 'Diamond', desc: 'Reach level 10', earned: level >= 10, color: 'var(--cyan)', current: level, target: 10, unit: 'level' },
    ]

    const achievements = [
      { title: 'First Upload', desc: 'Upload your first file', xp: 50, done: files.length >= 1 },
      { title: 'Quiz Champion', desc: 'Complete 10 quizzes', xp: 200, progress: Math.min(quizResults.length, 10), total: 10, done: quizResults.length >= 10 },
      { title: 'Chat Master', desc: 'Send 50 messages', xp: 150, progress: Math.min(messages.length, 50), total: 50, done: messages.length >= 50 },
      { title: 'Flashcard Pro', desc: 'Review 100 flashcards', xp: 300, progress: Math.min(flashcardsList.length, 100), total: 100, done: flashcardsList.length >= 100 },
    ]

    res.json({ badges, achievements, xp, level, streak })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router