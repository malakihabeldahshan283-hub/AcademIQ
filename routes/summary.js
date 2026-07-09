import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { aiSummarize } from '../utils/ai.js'
import { getUserFiles } from '../db/index.js'

const router = Router()

// POST /api/summary — summarize pasted text
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body
    if (!text?.trim()) return res.status(400).json({ error: 'Text is required' })
    if (text.length < 50) return res.status(400).json({ error: 'Text too short (min 50 characters)' })

    const summary = await aiSummarize(text)
    res.json({ summary })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/summary/file — summarize from uploaded file
router.post('/file', authMiddleware, async (req, res) => {
  try {
    const { fileId } = req.body
    const files = getUserFiles(req.user.id)
    const file = files.find(f => f.id === fileId)

    if (!file) return res.status(404).json({ error: 'File not found' })
    if (!file.extractedText) return res.status(400).json({ error: 'No text extracted from this file' })

    console.log('FILE ID:', fileId)
    console.log('FILE:', file)
    console.log('TEXT LENGTH:', file.extractedText?.length)

    const summary = await aiSummarize(file.extractedText)
    console.log('SUMMARY GENERATED:', summary)

    res.json({ summary, fileName: file.originalName })
  } catch (err) {
  console.error('SUMMARY ERROR =>', err)
  res.status(500).json({ error: err.message })
}
})

export default router
