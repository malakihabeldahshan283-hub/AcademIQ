import jwt from 'jsonwebtoken'
import { findUser } from '../db/index.js'

const SECRET = process.env.JWT_SECRET || 'academiq-dev-secret-change-in-production'

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, SECRET)
    const user = findUser(decoded.id)
    if (!user) return res.status(401).json({ error: 'User not found' })
    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function signToken(userId) {
  const SECRET = process.env.JWT_SECRET || 'academiq-dev-secret-change-in-production'
  return jwt.sign({ id: userId }, SECRET, { expiresIn: '7d' })
}
