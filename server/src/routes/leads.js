import { Router } from 'express'
import { z } from 'zod'
import Lead from '../models/Lead.js'

const router = Router()
const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40),
  email: z.email().optional().or(z.literal('')),
  source: z.enum(['coverage', 'contact', 'business', 'chatbot', 'other']).default('other'),
  consent: z.literal(true),
  message: z.string().trim().max(2000).optional(),
  address: z.object({ street: z.string().max(160).optional(), number: z.string().max(20).optional(), neighborhood: z.string().max(120).optional(), city: z.string().max(120).optional(), coordinates: z.array(z.number()).length(2).optional() }).optional(),
})

router.post('/', async (req, res, next) => {
  try {
    const parsed = leadSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del formulario.', errors: parsed.error.flatten() })
    const lead = await Lead.create(parsed.data)
    res.status(201).json({ message: 'Recibimos tu consulta.', data: { id: lead._id } })
  } catch (error) { next(error) }
})

export default router
