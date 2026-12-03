import app from '../server/src/app.js'
import { connectDatabase } from '../server/src/config/db.js'

export default async function handler(req, res) {
  try {
    await connectDatabase()
  } catch (error) {
    console.error('No se pudo conectar con MongoDB:', error)
    return res.status(500).json({ message: 'No pudimos completar la solicitud.' })
  }

  const forwardedPath = req.query?.path
  const path = Array.isArray(forwardedPath) ? forwardedPath.join('/') : forwardedPath
  if (typeof path !== 'string') {
    return res.status(400).json({ message: 'La ruta de la API no es válida.' })
  }

  const originalUrl = new URL(req.url || '/', 'http://vercel.local')
  originalUrl.searchParams.delete('path')
  const query = originalUrl.searchParams.toString()
  req.url = `/api/${path}${query ? `?${query}` : ''}`

  return app(req, res)
}
