import mongoose from 'mongoose'

let connectionPromise

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('Falta configurar MONGODB_URI.')
  if (mongoose.connection.readyState === 1) return
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise()
    return
  }

  if (!connectionPromise) connectionPromise = mongoose.connect(process.env.MONGODB_URI)
  try {
    await connectionPromise
    console.info('MongoDB conectado')
  } finally {
    connectionPromise = undefined
  }
}
