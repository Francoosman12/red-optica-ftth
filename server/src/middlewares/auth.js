import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.ro_session || (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null)
    if (!token || !process.env.JWT_SECRET) return res.status(401).json({ message: 'Iniciá sesión para continuar.' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findOne({ _id: payload.sub, active: true }).select('name email role')
    if (!user) return res.status(401).json({ message: 'La sesión ya no está disponible.' })
    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'La sesión no es válida.' })
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => roles.includes(req.user?.role)
    ? next()
    : res.status(403).json({ message: 'No tenés permisos para esta acción.' })
}
