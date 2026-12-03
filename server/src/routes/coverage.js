import { Router } from 'express'
import { z } from 'zod'
import CoverageZone from '../models/CoverageZone.js'
import CoverageInquiry from '../models/CoverageInquiry.js'

const router = Router()
const pointSchema = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })

router.post('/check', async (req, res, next) => {
  try {
    const point = pointSchema.safeParse(req.body)
    if (!point.success) return res.status(400).json({ message: 'Indicá una ubicación válida.' })
    const geometry = { type: 'Point', coordinates: [point.data.lng, point.data.lat] }
    const zones = await CoverageZone.find({ active: true, geometry: { $geoIntersects: { $geometry: geometry } } }).select('name status').lean()
    const zone = zones.find((entry) => entry.status === 'available') || zones.find((entry) => entry.status === 'upcoming')
    const status = zone?.status || 'unavailable'
    const inquiry = await CoverageInquiry.create({ status, zone: zone?._id || null })
    res.json({ id: inquiry.id, status, zoneName: zone?.name || null })
  } catch (error) { next(error) }
})

export default router
