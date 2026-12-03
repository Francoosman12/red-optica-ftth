import 'dotenv/config'
import { connectDatabase } from './config/db.js'
import app from './app.js'
const port = Number(process.env.PORT || 4000)

try {
  await connectDatabase()
  app.listen(port, () => console.info(`API disponible en http://localhost:${port}`))
} catch (error) {
  console.error(`No se pudo iniciar la API: ${error.message}`)
  process.exitCode = 1
}
