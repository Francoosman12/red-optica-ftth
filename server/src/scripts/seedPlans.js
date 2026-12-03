import 'dotenv/config'
import mongoose from 'mongoose'
import Plan from '../models/Plan.js'

const plans = [
  { name: 'Hogar 30', category: 'hogar', downloadMbps: 30, uploadMbps: 30, monthlyPrice: 15000, installationPrice: 20000, description: 'Fibra simétrica para tu día a día.', benefits: ['Velocidad simétrica', 'Ideal para navegación y streaming HD', 'Soporte técnico local'] },
  { name: 'Hogar 50', category: 'hogar', downloadMbps: 50, uploadMbps: 50, monthlyPrice: 17000, installationPrice: 20000, description: 'Más velocidad para todos en casa.', benefits: ['Velocidad simétrica', 'Streaming HD', 'Soporte técnico local'] },
  { name: 'Hogar 100', category: 'hogar', downloadMbps: 100, uploadMbps: 100, monthlyPrice: 19000, installationPrice: 20000, description: 'Conexión para hogares conectados.', benefits: ['Velocidad simétrica', 'Streaming 4K y gaming', 'Soporte prioritario'], featured: true },
  { name: 'Hogar 300', category: 'hogar', downloadMbps: 300, uploadMbps: 300, monthlyPrice: 23000, installationPrice: 20000, description: 'Rendimiento para múltiples dispositivos.', benefits: ['Velocidad simétrica', 'Streams 4K simultáneos', 'IP pública dinámica', 'Soporte premium'] },
  { name: 'Hogar 100 PLUS + TV', category: 'hogar', downloadMbps: 100, uploadMbps: 100, monthlyPrice: 25000, installationPrice: 20000, description: 'Internet de fibra y TV digital.', benefits: ['Fibra simétrica 100 Mbps', 'TV digital hasta 3 dispositivos Android', 'Soporte técnico local'], includesTv: true },
  { name: 'Hogar 300 PLUS + TV', category: 'hogar', downloadMbps: 300, uploadMbps: 300, monthlyPrice: 28000, installationPrice: 20000, description: 'Más velocidad y TV digital.', benefits: ['Fibra simétrica 300 Mbps', 'TV digital hasta 3 dispositivos Android', 'Soporte premium'], includesTv: true },
  { name: 'Comercio 50', category: 'comercio', downloadMbps: 50, uploadMbps: 50, monthlyPrice: 21000, installationPrice: 50000, description: 'Conectividad para comercios pequeños.', benefits: ['Velocidad simétrica', 'Soporte prioritario'] },
  { name: 'Comercio 100', category: 'comercio', downloadMbps: 100, uploadMbps: 100, monthlyPrice: 25000, installationPrice: 50000, description: 'Conexión estable para tu negocio.', benefits: ['Velocidad simétrica', 'Conexión para sistemas POS', 'Soporte prioritario'], featured: true },
  { name: 'Comercio 300', category: 'comercio', downloadMbps: 300, uploadMbps: 300, monthlyPrice: 30000, installationPrice: 50000, description: 'Rendimiento para operaciones exigentes.', benefits: ['Velocidad simétrica', 'Múltiples dispositivos', 'Soporte empresarial'] },
].map((plan) => ({ ...plan, commercialVerified: false }))

try {
  if (!process.env.MONGODB_URI) throw new Error('Falta configurar MONGODB_URI.')
  await mongoose.connect(process.env.MONGODB_URI)
  for (const plan of plans) {
    await Plan.updateOne({ name: plan.name, category: plan.category }, { $setOnInsert: plan }, { upsert: true })
  }
  console.info(`${plans.length} planes de referencia cargados. Todos requieren validación comercial.`)
} finally {
  await mongoose.disconnect()
}
