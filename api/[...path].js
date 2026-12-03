import app from '../server/src/app.js'
import { connectDatabase } from '../server/src/config/db.js'

export default async function handler(req, res) {
  try {
    await connectDatabase()
  } catch (error) {
    console.error('No se pudo conectar con MongoDB:', error)
    return res.status(500).json({ message: 'No pudimos completar la solicitud.' })
  }

  const requestUrl = req.url || '/'
  if (!/^\/api(?:\/|$)/.test(requestUrl)) {
    req.url = `/api${requestUrl.startsWith('/') ? '' : '/'}${requestUrl}`
  }
  return app(req, res)
}
