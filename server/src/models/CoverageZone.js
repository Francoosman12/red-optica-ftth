import mongoose from 'mongoose'

const coverageZoneSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  status: { type: String, enum: ['available', 'upcoming', 'unavailable'], required: true, index: true },
  geometry: { type: { type: String, enum: ['Polygon', 'MultiPolygon'], required: true }, coordinates: { type: Array, required: true } },
  active: { type: Boolean, default: true, index: true },
  notes: { type: String, default: '' },
}, { timestamps: true })

coverageZoneSchema.index({ geometry: '2dsphere' })

export default mongoose.model('CoverageZone', coverageZoneSchema)
