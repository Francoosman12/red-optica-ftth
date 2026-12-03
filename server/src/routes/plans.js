import { Router } from 'express'
import Plan from '../models/Plan.js'

const router = Router()

router.get('/', async (req, res, next) => {
  try {
    const filter = { active: true }
    if (['hogar', 'comercio'].includes(req.query.category)) filter.category = req.query.category
    const plans = await Plan.find(filter).sort({ category: 1, monthlyPrice: 1 }).lean()
    res.json({ data: plans })
  } catch (error) { next(error) }
})

export default router
