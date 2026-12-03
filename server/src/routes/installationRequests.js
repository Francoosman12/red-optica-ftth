import { Router } from 'express'
import { z } from 'zod'
import InstallationRequest from '../models/InstallationRequest.js'
import Plan from '../models/Plan.js'
import { notifyNewInstallation } from '../services/notifications.js'
import CoverageInquiry from '../models/CoverageInquiry.js'

const router = Router()
const requestSchema = z.object({
  planId: z.string().regex(/^[a-f\d]{24}$/i),
  coverageInquiryId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  customer: z.object({ name: z.string().trim().min(2).max(120), dni: z.string().trim().min(6).max(20), phone: z.string().trim().min(6).max(40), email: z.email() }),
  address: z.object({ street: z.string().trim().min(2).max(160), number: z.string().trim().min(1).max(20), neighborhood: z.string().trim().max(120).optional(), city: z.string().trim().min(2).max(120), reference: z.string().trim().max(500).optional(), coordinates: z.array(z.number()).length(2).optional() }),
  contactPreference: z.enum(['whatsapp', 'phone', 'email']).default('whatsapp'),
  consent: z.literal(true),
})

router.post('/', async (req, res, next) => {
  try {
    const parsed = requestSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos y el consentimiento antes de continuar.', errors: parsed.error.flatten() })
    const plan = await Plan.findOne({ _id: parsed.data.planId, active: true }).select('_id')
    if (!plan) return res.status(404).json({ message: 'El plan seleccionado ya no está disponible.' })
    const coverageInquiry = parsed.data.coverageInquiryId ? await CoverageInquiry.findOne({ _id: parsed.data.coverageInquiryId, status: 'available' }).select('_id') : null
    if (parsed.data.coverageInquiryId && !coverageInquiry) return res.status(409).json({ message: 'Volvé a consultar la cobertura antes de enviar la solicitud.' })
    const { coverageInquiryId, ...requestData } = parsed.data
    const request = await InstallationRequest.create({ ...requestData, coverageInquiry: coverageInquiry?._id || null, plan: plan._id })
    const populated = await request.populate('plan', 'name category downloadMbps monthlyPrice')
    void notifyNewInstallation(populated).catch((error) => console.error(`No se pudo enviar la notificación de la solicitud ${request.requestNumber}: ${error.message}`))
    res.status(201).json({ message: 'Solicitud registrada.', data: { requestNumber: request.requestNumber } })
  } catch (error) { next(error) }
})

export default router
