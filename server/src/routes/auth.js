import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import User from '../models/User.js'
import { requireAuth } from '../middlewares/auth.js'

const router = Router()
const loginSchema = z.object({ email: z.email(), password: z.string().min(1).max(200) })
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false })

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Ingresá un correo y una contraseña válidos.' })
    const user = await User.findOne({ email: parsed.data.email.toLowerCase(), active: true }).select('+passwordHash')
    const valid = user && await bcrypt.compare(parsed.data.password, user.passwordHash)
    if (!valid || !process.env.JWT_SECRET) return res.status(401).json({ message: 'Correo o contraseña incorrectos.' })
    user.lastLoginAt = new Date()
    await user.save()
    const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'red-optica-ftth' })
    res.cookie('ro_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 8 * 60 * 60 * 1000, path: '/' })
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch (error) { next(error) }
})

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }))
router.post('/logout', (_req, res) => {
  res.clearCookie('ro_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' })
  res.status(204).end()
})

export default router
