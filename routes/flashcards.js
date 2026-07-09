import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiGenerateFlashcards } from '../utils/ai.js'
import { getUserFlashcards, saveFlashcards, getUserFiles } from '../db/index.js'
import { v4 as uuid } from 'uuid'

const router = Router()

// GET /api/flashcards
router.get('/', authMiddleware, (req, res) => {
  const cards = getUserFlashcards(req.user.id)
  res.json({ cards })
})

// POST /api/flashcards/generate — generate from text
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { text, count = 8 } = req.body
    if (!text?.trim()) return res.status(400).json({ error: 'Text is required' })

    const generated = await aiGenerateFlashcards(text, Math.min(count, 20))

    // Add IDs and save
    const cards = generated.map(c => ({ id: uuid(), ...c, createdAt: new Date().toISOString() }))
    const existing = getUserFlashcards(req.user.id)
    saveFlashcards(req.user.id, [...existing, ...cards])

    res.json({ cards })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/flashcards/generate/file
router.post('/generate/file', authMiddleware, async (req, res) => {
  try {
    const { fileId, count = 8 } = req.body
    const files = getUserFiles(req.user.id)
    const file = files.find(f => f.id === fileId)
    if (!file?.extractedText) return res.status(404).json({ error: 'File not found or no text extracted' })

    const generated = await aiGenerateFlashcards(file.extractedText, count)
    const cards = generated.map(c => ({ id: uuid(), ...c, source: file.originalName, createdAt: new Date().toISOString() }))
    const existing = getUserFlashcards(req.user.id)
    saveFlashcards(req.user.id, [...existing, ...cards])

    res.json({ cards })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/flashcards/:id
router.delete('/:id', authMiddleware, (req, res) => {
  const cards = getUserFlashcards(req.user.id).filter(c => c.id !== req.params.id)
  saveFlashcards(req.user.id, cards)
  res.json({ message: 'Card deleted' })
})

// DELETE /api/flashcards — clear all
router.delete('/', authMiddleware, (req, res) => {
  saveFlashcards(req.user.id, [])
  res.json({ message: 'All flashcards cleared' })
})

export default router
