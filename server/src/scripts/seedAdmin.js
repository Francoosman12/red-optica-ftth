import 'dotenv/config'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import User from '../models/User.js'

try {
  const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!MONGODB_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Configurá MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL y ADMIN_PASSWORD en server/.env.')
  }
  if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD debe tener al menos 12 caracteres.')
  await mongoose.connect(MONGODB_URI)
  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })
  if (existing) throw new Error('Ya existe un usuario con ADMIN_EMAIL. No se modificó la cuenta.')
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), passwordHash, role: 'admin' })
  console.info('Cuenta administradora creada. La contraseña no se guardó en texto plano.')
} finally {
  await mongoose.disconnect()
}
