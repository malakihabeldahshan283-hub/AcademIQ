import { Router } from 'express'
import multer from 'multer'
import { join, dirname, extname } from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuid } from 'uuid'
import { authMiddleware } from '../middleware/auth.js'

const __dir = dirname(fileURLToPath(import.meta.url))
const router = Router()

const upload = multer({
  dest: join(__dir, '../uploads/ocr-temp'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp']
    allowed.includes(extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(new Error('Images only'))
  }
})

// POST /api/ocr
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' })

    let text = ''
    let confidence = 0

    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('eng')
      const result = await worker.recognize(req.file.path)
      text = result.data.text.trim()
      confidence = Math.round(result.data.confidence)
      await worker.terminate()
    } catch (ocrErr) {
      console.error('OCR error:', ocrErr.message)
      text = 'OCR processing failed. Please ensure Tesseract is installed and the image is clear.'
      confidence = 0
    }

    // Clean up temp file
    try {
      const { unlink } = await import('fs/promises')
      await unlink(req.file.path)
    } catch {}

    res.json({ text, confidence, wordCount: text.split(/\s+/).filter(Boolean).length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
