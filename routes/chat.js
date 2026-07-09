import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiChat } from '../utils/ai.js'
import { saveChatMessage, getChatHistory } from '../db/index.js'

const router = Router()

// POST /api/chat
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { message, history = [] } = req.body
    if (!message?.trim()) return res.status(400).json({ error: 'Message is required' })

    // Build messages array for OpenAI
    const messages = [
      ...history.slice(-10).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text })),
      { role: 'user', content: message }
    ]

    const reply = await aiChat(messages, `You are AcademIQ, an expert AI study tutor helping students learn effectively. 
The student's name is ${req.user.name}. 
Explain concepts clearly with real examples. Use **Bold** for headers and • bullets for lists.
Be encouraging, concise, and educational.`)

    // Save to history
    saveChatMessage(req.user.id, { role: 'user', text: message, timestamp: new Date().toISOString() })
    saveChatMessage(req.user.id, { role: 'ai', text: reply, timestamp: new Date().toISOString() })

    res.json({ reply })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/chat/history
router.get('/history', authMiddleware, (req, res) => {
  const history = getChatHistory(req.user.id)
  res.json({ history })
})

export default router
