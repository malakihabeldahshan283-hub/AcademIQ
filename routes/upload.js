import { Router } from 'express'
import multer from 'multer'
import { join, dirname, extname } from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuid } from 'uuid'
import { authMiddleware } from '../middleware/auth.js'
import { addFile, getUserFiles } from '../db/index.js'

const __dir = dirname(fileURLToPath(import.meta.url))
const router = Router()

const storage = multer.diskStorage({
  destination: join(__dir, '../uploads'),
  filename: (req, file, cb) => {
    cb(null, `${uuid()}${extname(file.originalname)}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.pptx', '.txt', '.png', '.jpg', '.jpeg', '.mp3', '.wav']
    if (allowed.includes(extname(file.originalname).toLowerCase())) cb(null, true)
    else cb(new Error('File type not supported'))
  }
})

// Extract text from uploaded file
async function extractText(filePath, ext) {
  try {
    if (ext === '.txt') {
      const { readFileSync } = await import('fs')
      return readFileSync(filePath, 'utf8')
    }

    if (ext === '.pdf') {
      const { default: pdfParse } = await import('pdf-parse')
      const { readFileSync } = await import('fs')
      const buffer = readFileSync(filePath)
      const data = await pdfParse(buffer)
      return data.text
    }

    if (ext === '.docx') {
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ path: filePath })
      return result.value
    }

    // PPTX, images, audio — return placeholder
    if (ext === '.pptx') return 'PowerPoint file uploaded. Text extraction available with pptx-parser.'
    if (['.png', '.jpg', '.jpeg'].includes(ext)) return 'Image file — use OCR endpoint to extract text.'
    if (['.mp3', '.wav'].includes(ext)) return 'Audio file — use Whisper API for transcription.'

    return ''
  } catch (err) {
    console.error('Text extraction error:', err.message)
    return ''
  }
}

// POST /api/upload
router.post('/', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

    const ext = extname(req.file.originalname).toLowerCase()
    const extractedText = await extractText(req.file.path, ext)

    const fileRecord = addFile({
      id: uuid(),
      userId: req.user.id,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      size: req.file.size,
      type: ext.replace('.', '').toUpperCase(),
      extractedText: extractedText.slice(0, 10000), // limit stored text
      uploadedAt: new Date().toISOString(),
      path: req.file.path
    })

    res.json({
      file: {
        id: fileRecord.id,
        name: fileRecord.originalName,
        size: `${(fileRecord.size / 1024).toFixed(1)} KB`,
        type: fileRecord.type,
        hasText: extractedText.length > 0,
        preview: extractedText.slice(0, 300)
      }
    })
  }  catch (err) {
  console.error("UPLOAD ERROR:")
  console.error(err)
  console.error(err.stack)

  res.status(500).json({
    error: err.message
  })
}
})

// GET /api/upload — list user's files
router.get('/', authMiddleware, (req, res) => {
  const files = getUserFiles(req.user.id).map(f => ({
    id: f.id,
    name: f.originalName,
    size: `${(f.size / 1024).toFixed(1)} KB`,
    type: f.type,
    uploadedAt: f.uploadedAt,
    hasText: (f.extractedText || '').length > 0
  }))
  res.json({ files })
})

export default router
