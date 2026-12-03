import { Router } from 'express'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import Plan from '../models/Plan.js'
import CoverageZone from '../models/CoverageZone.js'
import InstallationRequest from '../models/InstallationRequest.js'
import Lead from '../models/Lead.js'
import User from '../models/User.js'
import AdminActivity from '../models/AdminActivity.js'
import Customer from '../models/Customer.js'
import SupportTicket from '../models/SupportTicket.js'
import CoverageInquiry from '../models/CoverageInquiry.js'
import { requireAuth, allowRoles } from '../middlewares/auth.js'

const router = Router()
router.use(requireAuth)
const commercialRoles = allowRoles('admin', 'comercial')
const planSchema = z.object({
  name: z.string().trim().min(2).max(100), category: z.enum(['hogar', 'comercio']),
  downloadMbps: z.number().int().positive(), uploadMbps: z.number().int().positive(),
  monthlyPrice: z.number().nonnegative(), installationPrice: z.number().nonnegative().default(0),
  description: z.string().max(500).optional(), benefits: z.array(z.string().max(200)).max(15).default([]),
  featured: z.boolean().default(false), includesTv: z.boolean().default(false), active: z.boolean().default(true),
  commercialVerified: z.boolean().default(false),
})
const zoneBaseSchema = z.object({
  name: z.string().trim().min(2).max(120), status: z.enum(['available', 'upcoming', 'unavailable']),
  geometry: z.object({ type: z.enum(['Polygon', 'MultiPolygon']), coordinates: z.array(z.unknown()).min(1) }),
  active: z.boolean().default(true), notes: z.string().max(2000).optional(),
})
function validGeometry(geometry) {
  if (!geometry) return true
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polygons.every((polygon) => Array.isArray(polygon) && polygon.length > 0 && polygon.every((ring) => {
    if (!Array.isArray(ring) || ring.length < 4) return false
    const validPoints = ring.every((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite) && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90)
    const first = ring[0]
    const last = ring[ring.length - 1]
    return validPoints && first[0] === last[0] && first[1] === last[1]
  }))
}
const zoneSchema = zoneBaseSchema.refine((value) => validGeometry(value.geometry), { path: ['geometry'], message: 'Dibujá un polígono válido y cerrado.' })
const requestStatuses = ['new', 'review', 'contacted', 'feasibility', 'approved', 'scheduled', 'installed', 'rejected']
const leadStatuses = ['new', 'contacted', 'qualified', 'closed']

async function record(req, action, entity, entityId, details = {}) {
  await AdminActivity.create({ user: req.user._id, action, entity, entityId: String(entityId || ''), details })
}

router.get('/dashboard', commercialRoles, async (_req, res, next) => {
  try {
    const [leads, pendingRequests, requests, zones, newLeads, topPlans, customers, installed, openTickets, availableCoverage, coverageConversions] = await Promise.all([
      Lead.countDocuments(), InstallationRequest.countDocuments({ status: { $in: ['new', 'review', 'feasibility'] } }),
      InstallationRequest.countDocuments(), CoverageZone.countDocuments({ active: true }),
      Lead.countDocuments({ status: 'new' }),
      InstallationRequest.aggregate([{ $group: { _id: '$plan', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }, { $lookup: { from: 'plans', localField: '_id', foreignField: '_id', as: 'plan' } }, { $unwind: '$plan' }, { $project: { _id: 0, name: '$plan.name', count: 1 } }]),
      Customer.countDocuments(), InstallationRequest.countDocuments({ status: 'installed' }), SupportTicket.countDocuments({ status: { $in: ['open', 'in_progress', 'waiting'] } }),
      CoverageInquiry.countDocuments({ status: 'available' }), InstallationRequest.countDocuments({ coverageInquiry: { $ne: null } }),
    ])
    res.json({ data: { leads, pendingRequests, requests, zones, newLeads, topPlans, customers, installed, openTickets, availableCoverage, conversion: availableCoverage ? Math.round((coverageConversions / availableCoverage) * 100) : 0 } })
  } catch (error) { next(error) }
})

router.get('/plans', commercialRoles, async (_req, res, next) => {
  try { res.json({ data: await Plan.find().sort({ category: 1, monthlyPrice: 1 }).lean() }) } catch (error) { next(error) }
})
router.post('/plans', commercialRoles, async (req, res, next) => {
  try {
    const parsed = planSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del plan.', errors: parsed.error.flatten() })
    const plan = await Plan.create(parsed.data)
    await record(req, 'create', 'plan', plan._id)
    res.status(201).json({ data: plan })
  } catch (error) { next(error) }
})
router.patch('/plans/:id', commercialRoles, async (req, res, next) => {
  try {
    const parsed = planSchema.partial().safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del plan.', errors: parsed.error.flatten() })
    const plan = await Plan.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true })
    if (!plan) return res.status(404).json({ message: 'No encontramos el plan.' })
    await record(req, 'update', 'plan', plan._id, parsed.data)
    res.json({ data: plan })
  } catch (error) { next(error) }
})

router.get('/zones', allowRoles('admin', 'comercial', 'soporte'), async (_req, res, next) => {
  try { res.json({ data: await CoverageZone.find().sort({ updatedAt: -1 }).lean() }) } catch (error) { next(error) }
})
router.post('/zones', allowRoles('admin', 'soporte'), async (req, res, next) => {
  try {
    const parsed = zoneSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá la zona y su geometría.', errors: parsed.error.flatten() })
    const zone = await CoverageZone.create(parsed.data)
    await record(req, 'create', 'coverage-zone', zone._id, { name: zone.name, status: zone.status })
    res.status(201).json({ data: zone })
  } catch (error) { next(error) }
})
router.patch('/zones/:id', allowRoles('admin', 'soporte'), async (req, res, next) => {
  try {
    const parsed = zoneBaseSchema.partial().refine((value) => validGeometry(value.geometry), { path: ['geometry'], message: 'Dibujá un polígono válido y cerrado.' }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos de la zona.', errors: parsed.error.flatten() })
    const zone = await CoverageZone.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true })
    if (!zone) return res.status(404).json({ message: 'No encontramos la zona.' })
    await record(req, 'update', 'coverage-zone', zone._id, { name: zone.name, status: zone.status })
    res.json({ data: zone })
  } catch (error) { next(error) }
})
router.delete('/zones/:id', allowRoles('admin', 'soporte'), async (req, res, next) => {
  try {
    const zone = await CoverageZone.findByIdAndDelete(req.params.id)
    if (!zone) return res.status(404).json({ message: 'No encontramos la zona.' })
    await record(req, 'delete', 'coverage-zone', zone._id, { name: zone.name })
    res.status(204).end()
  } catch (error) { next(error) }
})

router.get('/requests', commercialRoles, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30))
    const [data, total] = await Promise.all([
      InstallationRequest.find().populate('plan', 'name category downloadMbps uploadMbps monthlyPrice installationPrice').populate('assignedTo', 'name email').populate('observations.author', 'name role').populate('customerRecord', 'customerNumber').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      InstallationRequest.countDocuments(),
    ])
    res.json({ data, pagination: { page, limit, total } })
  } catch (error) { next(error) }
})
router.get('/staff', commercialRoles, async (_req, res, next) => {
  try { res.json({ data: await User.find({ active: true, role: { $in: ['admin', 'comercial'] } }).select('name email role').sort({ name: 1 }).lean() }) } catch (error) { next(error) }
})
router.patch('/requests/:id', commercialRoles, async (req, res, next) => {
  try {
    const schema = z.object({ status: z.enum(requestStatuses).optional(), assignedTo: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(), observation: z.string().trim().min(1).max(2000).optional() })
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá el cambio solicitado.', errors: parsed.error.flatten() })
    const changes = { ...parsed.data }
    delete changes.observation
    const update = { $set: changes }
    if (parsed.data.observation) update.$push = { observations: { author: req.user._id, text: parsed.data.observation } }
    const request = await InstallationRequest.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate('plan', 'name category downloadMbps uploadMbps monthlyPrice installationPrice').populate('assignedTo', 'name email').populate('observations.author', 'name role')
    if (!request) return res.status(404).json({ message: 'No encontramos la solicitud.' })
    if (request.status === 'installed' && !request.customerRecord) {
      const customer = await Customer.findOneAndUpdate({ sourceRequest: request._id }, { $setOnInsert: {
        sourceRequest: request._id, customerNumber: `CLI-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        name: request.customer.name, dni: request.customer.dni, phone: request.customer.phone,
        email: request.customer.email, address: request.address, plan: request.plan?._id || request.plan, serviceStatus: 'active',
      } }, { upsert: true, new: true, setDefaultsOnInsert: true })
      request.customerRecord = customer._id
      await request.save()
    }
    await record(req, 'update', 'installation-request', request._id, changes)
    res.json({ data: request })
  } catch (error) { next(error) }
})

router.get('/leads', commercialRoles, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30))
    const [data, total] = await Promise.all([Lead.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Lead.countDocuments()])
    res.json({ data, pagination: { page, limit, total } })
  } catch (error) { next(error) }
})
router.patch('/leads/:id', commercialRoles, async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(leadStatuses), notes: z.string().max(2000).optional() }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del lead.', errors: parsed.error.flatten() })
    const lead = await Lead.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true })
    if (!lead) return res.status(404).json({ message: 'No encontramos el lead.' })
    await record(req, 'update', 'lead', lead._id, parsed.data)
    res.json({ data: lead })
  } catch (error) { next(error) }
})

router.get('/customers', allowRoles('admin', 'comercial', 'soporte'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))
    const [data, total] = await Promise.all([Customer.find().populate('plan', 'name category downloadMbps').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Customer.countDocuments()])
    res.json({ data, pagination: { page, limit, total } })
  } catch (error) { next(error) }
})
router.post('/customers', allowRoles('admin', 'comercial'), async (req, res, next) => {
  try {
    const parsed = z.object({ name: z.string().trim().min(2).max(120), dni: z.string().trim().min(6).max(20), phone: z.string().trim().min(6).max(40), email: z.email(), address: z.object({ street: z.string().max(160), number: z.string().max(20), neighborhood: z.string().max(120).optional(), city: z.string().max(120) }), plan: z.string().regex(/^[a-f\d]{24}$/i).optional(), serviceStatus: z.enum(['pending', 'active', 'suspended', 'cancelled']).default('pending'), dueDay: z.number().int().min(1).max(28).default(10), notes: z.string().max(2000).optional() }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del cliente.', errors: parsed.error.flatten() })
    const customer = await Customer.create(parsed.data)
    await record(req, 'create', 'customer', customer._id, { customerNumber: customer.customerNumber })
    res.status(201).json({ data: customer })
  } catch (error) { next(error) }
})
router.patch('/customers/:id', allowRoles('admin', 'comercial', 'soporte'), async (req, res, next) => {
  try {
    const parsed = z.object({ phone: z.string().trim().min(6).max(40).optional(), email: z.email().optional(), plan: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(), serviceStatus: z.enum(['pending', 'active', 'suspended', 'cancelled']).optional(), dueDay: z.number().int().min(1).max(28).optional(), notes: z.string().max(2000).optional() }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los cambios del cliente.', errors: parsed.error.flatten() })
    const customer = await Customer.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true }).populate('plan', 'name category downloadMbps')
    if (!customer) return res.status(404).json({ message: 'No encontramos el cliente.' })
    await record(req, 'update', 'customer', customer._id, parsed.data)
    res.json({ data: customer })
  } catch (error) { next(error) }
})

router.get('/support-tickets', allowRoles('admin', 'soporte'), async (req, res, next) => {
  try {
    const data = await SupportTicket.find().populate('customer', 'customerNumber name phone email').populate('assignedTo', 'name email').sort({ createdAt: -1 }).limit(100).lean()
    res.json({ data })
  } catch (error) { next(error) }
})
router.patch('/support-tickets/:id', allowRoles('admin', 'soporte'), async (req, res, next) => {
  try {
    const parsed = z.object({ status: z.enum(['open', 'in_progress', 'waiting', 'resolved', 'closed']).optional(), priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(), update: z.string().trim().min(1).max(2000).optional() }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los cambios del reclamo.', errors: parsed.error.flatten() })
    const changes = { ...parsed.data }
    delete changes.update
    const update = { $set: changes }
    if (parsed.data.update) update.$push = { updates: { author: req.user._id, message: parsed.data.update } }
    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate('customer', 'customerNumber name phone email')
    if (!ticket) return res.status(404).json({ message: 'No encontramos el reclamo.' })
    await record(req, 'update', 'support-ticket', ticket._id, changes)
    res.json({ data: ticket })
  } catch (error) { next(error) }
})

router.get('/users', allowRoles('admin'), async (_req, res, next) => {
  try { res.json({ data: await User.find().select('name email role active lastLoginAt createdAt').sort({ createdAt: -1 }).lean() }) } catch (error) { next(error) }
})
router.post('/users', allowRoles('admin'), async (req, res, next) => {
  try {
    const parsed = z.object({ name: z.string().trim().min(2).max(120), email: z.email(), password: z.string().min(12).max(200), role: z.enum(['admin', 'comercial', 'soporte']) }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del usuario.', errors: parsed.error.flatten() })
    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    const user = await User.create({ ...parsed.data, passwordHash })
    await record(req, 'create', 'user', user._id, { email: user.email, role: user.role })
    res.status(201).json({ data: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch (error) { next(error) }
})
router.patch('/users/:id', allowRoles('admin'), async (req, res, next) => {
  try {
    const parsed = z.object({ name: z.string().trim().min(2).max(120).optional(), email: z.email().optional(), role: z.enum(['admin', 'comercial', 'soporte']).optional(), active: z.boolean().optional(), password: z.string().min(12).max(200).optional() }).refine((value) => Object.keys(value).length > 0, { message: 'Indicá al menos un cambio.' }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos del usuario.', errors: parsed.error.flatten() })
    if (String(req.user._id) === req.params.id && (parsed.data.active === false || (parsed.data.role && parsed.data.role !== 'admin'))) return res.status(400).json({ message: 'No podés desactivar ni quitar el rol administrador de tu propia cuenta.' })
    const changes = { ...parsed.data }
    if (changes.password) { changes.passwordHash = await bcrypt.hash(changes.password, 12); delete changes.password }
    const user = await User.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true }).select('name email role active lastLoginAt createdAt')
    if (!user) return res.status(404).json({ message: 'No encontramos el usuario.' })
    await record(req, 'update', 'user', user._id, { email: user.email, role: user.role, active: user.active })
    res.json({ data: user })
  } catch (error) { next(error) }
})
router.get('/activity', allowRoles('admin'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))
    const [data, total] = await Promise.all([
      AdminActivity.find().populate('user', 'name email role').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AdminActivity.countDocuments(),
    ])
    res.json({ data, pagination: { page, limit, total } })
  } catch (error) { next(error) }
})

const companySettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(120), legalName: z.string().trim().max(160).optional().default(''),
  taxId: z.string().trim().max(30).optional().default(''), email: z.email().or(z.literal('')).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''), whatsapp: z.string().trim().max(40).optional().default(''),
  website: z.string().trim().max(180).optional().default(''), address: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().max(100).optional().default(''), province: z.string().trim().max(100).optional().default(''),
  businessHours: z.string().trim().max(500).optional().default(''), currency: z.enum(['ARS', 'USD']).default('ARS'),
})
router.get('/settings/company', allowRoles('admin'), async (_req, res, next) => {
  try {
    const settings = await AdminActivity.db.collection('companysettings').findOne({ _id: 'company' })
    res.json({ data: settings?.data || { companyName: 'RED ÓPTICA FTTH', legalName: '', taxId: '', email: '', phone: '', whatsapp: '', website: '', address: '', city: '', province: '', businessHours: '', currency: 'ARS' } })
  } catch (error) { next(error) }
})
router.patch('/settings/company', allowRoles('admin'), async (req, res, next) => {
  try {
    const parsed = companySettingsSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Revisá los datos de la empresa.', errors: parsed.error.flatten() })
    await AdminActivity.db.collection('companysettings').updateOne({ _id: 'company' }, { $set: { data: parsed.data, updatedAt: new Date(), updatedBy: req.user._id } }, { upsert: true })
    await record(req, 'update', 'company-settings', 'company', { companyName: parsed.data.companyName })
    res.json({ data: parsed.data })
  } catch (error) { next(error) }
})

export default router
