import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import plansRouter from './routes/plans.js'
import coverageRouter from './routes/coverage.js'
import leadsRouter from './routes/leads.js'
import installationRequestsRouter from './routes/installationRequests.js'
import authRouter from './routes/auth.js'
import adminRouter from './routes/admin.js'
import assistantRouter from './routes/assistant.js'

const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())
const corsMiddleware = cors({
  origin: (origin, callback) => {
    const isLocalDevelopment = origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
    if (!origin || allowedOrigins.includes(origin) || isLocalDevelopment) return callback(null, true)
    return callback(new Error('Origen no permitido por CORS.'))
  },
  credentials: true,
})

app.use(helmet())
app.use((req, res, next) => {
  const origin = req.get('origin')
  const protocol = req.get('x-forwarded-proto')?.split(',')[0] || req.protocol
  const host = req.get('x-forwarded-host')?.split(',')[0] || req.get('host')
  if (origin && host && origin === `${protocol}://${host}`) return next()
  return corsMiddleware(req, res, next)
})
app.use(cookieParser())
app.use(express.json({ limit: '20kb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 150, standardHeaders: 'draft-7', legacyHeaders: false }))

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/plans', plansRouter)
app.use('/api/coverage', coverageRouter)
app.use('/api/leads', leadsRouter)
app.use('/api/installation-requests', installationRequestsRouter)
app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)
app.use('/api/assistant', assistantRouter)
app.use((_req, res) => res.status(404).json({ message: 'No encontramos esa ruta.' }))
app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ message: 'No pudimos completar la solicitud.' })
})

export default app
