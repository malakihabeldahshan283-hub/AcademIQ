import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { v4 as uuid } from 'uuid'
import { findUserByEmail, createUser, findUser, updateUser, getLeaderboard } from '../db/index.js'
import { signToken } from '../middleware/auth.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' })
    }
    if (findUserByEmail(email)) {
      return res.status(409).json({ error: 'Email already registered' })
    }

    const hashed = await bcrypt.hash(password, 10)
    const user = createUser({
      id: uuid(),
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashed,
      xp: 0,
      createdAt: new Date().toISOString()
    })

    const token = signToken(user.id)
    const { password: _, ...safeUser } = user
    res.status(201).json({ token, user: safeUser })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = findUserByEmail(email.toLowerCase())
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' })

    const token = signToken(user.id)
    const { password: _, ...safeUser } = user
    res.json({ token, user: safeUser })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  const { password: _, ...safeUser } = req.user
  res.json({ user: safeUser })
})

// POST /api/auth/xp  — add XP to user
router.post('/xp', authMiddleware, (req, res) => {
  const { amount } = req.body
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid XP amount' })
  const updated = updateUser(req.user.id, { xp: (req.user.xp || 0) + amount })
  const { password: _, ...safeUser } = updated
  res.json({ user: safeUser })
})

// GET /api/auth/leaderboard
router.get('/leaderboard', authMiddleware, (req, res) => {
  res.json({ leaderboard: getLeaderboard() })
})

export default router
