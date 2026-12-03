import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import Plan from '../models/Plan.js'

const router = Router()
const chatSchema = z.object({ message: z.string().trim().min(2).max(1200) })
const chatLimiter = rateLimit({ windowMs: 60_000, limit: 12, standardHeaders: 'draft-7', legacyHeaders: false })

function safeReply(message, plans) {
  const text = message.toLowerCase()
  if (/cobertura|llegan|llega|mi casa|domicilio|direcci[oó]n/.test(text)) {
    return 'La cobertura depende de cada domicilio. Podés marcar tu ubicación en la página de cobertura y el sistema revisa las zonas configuradas; el equipo técnico confirma la factibilidad antes de instalar.'
  }
  if (!plans.length) {
    return 'Todavía no tengo información comercial aprobada para darte precios o recomendar un plan. El equipo puede confirmarte las opciones vigentes por WhatsApp.'
  }
  if (/precio|cu[aá]nto|plan|velocidad|me conviene|recomend/.test(text)) {
    const list = plans.map((plan) => `${plan.name}: ${plan.downloadMbps} Mbps simétricos, ${new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(plan.monthlyPrice)} por mes`).join('; ')
    return `Estos son los planes validados: ${list}. Para revisar qué opción encaja con tu uso, contame cuántas personas y dispositivos se conectan. También podés conversar con el equipo por WhatsApp.`
  }
  return 'Puedo ayudarte con planes y cobertura usando información confirmada. Para una consulta particular, el equipo local está disponible por WhatsApp.'
}

router.post('/chat', chatLimiter, async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Escribí una consulta de hasta 1200 caracteres.' })
    const plans = await Plan.find({ active: true, commercialVerified: true }).select('name category downloadMbps uploadMbps monthlyPrice installationPrice benefits includesTv').lean()
    if (!plans.length) return res.json({ reply: safeReply(parsed.data.message, plans), source: 'validated-fallback' })
    const endpoint = process.env.AI_API_URL
    const key = process.env.AI_API_KEY
    if (!endpoint || !key || !process.env.AI_MODEL) return res.json({ reply: safeReply(parsed.data.message, plans), source: 'validated-fallback' })
    const prompt = `Sos el asistente comercial de RED ÓPTICA FTTH en San Miguel de Tucumán. Respondé en español rioplatense claro y breve. Usá exclusivamente el catálogo JSON de planes provisto. No inventes precios, condiciones, equipos ni cobertura. Si no tenés un dato, recomendá atención humana por WhatsApp. Nunca confirmes cobertura sin indicar que debe verificarse para el domicilio. No pidas DNI ni información sensible. Si el usuario describe su uso, recomendá un plan del catálogo solo con los datos disponibles y explicá por qué. No inventes porcentajes ni garantías. Catálogo validado: ${JSON.stringify(plans)}`
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: process.env.AI_MODEL, messages: [{ role: 'system', content: prompt }, { role: 'user', content: parsed.data.message }], temperature: 0.2, max_tokens: 350 }),
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) throw new Error(`El proveedor de IA devolvió HTTP ${response.status}.`)
    const result = await response.json()
    const reply = result.choices?.[0]?.message?.content
    if (typeof reply !== 'string' || !reply.trim()) throw new Error('El proveedor de IA devolvió una respuesta vacía.')
    res.json({ reply: reply.trim(), source: 'ai-provider' })
  } catch (error) { next(error) }
})

export default router
