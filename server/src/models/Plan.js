import mongoose from 'mongoose'

const planSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['hogar', 'comercio'], required: true, index: true },
  downloadMbps: { type: Number, required: true, min: 1 },
  uploadMbps: { type: Number, required: true, min: 1 },
  monthlyPrice: { type: Number, required: true, min: 0 },
  installationPrice: { type: Number, min: 0, default: 0 },
  description: { type: String, default: '' },
  benefits: [{ type: String }],
  featured: { type: Boolean, default: false },
  includesTv: { type: Boolean, default: false },
  active: { type: Boolean, default: true, index: true },
  commercialVerified: { type: Boolean, default: false },
}, { timestamps: true })

planSchema.index({ category: 1, active: 1, monthlyPrice: 1 })

export default mongoose.model('Plan', planSchema)
