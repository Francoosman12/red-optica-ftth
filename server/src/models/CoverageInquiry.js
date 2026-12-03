import mongoose from 'mongoose'

const coverageInquirySchema = new mongoose.Schema({
  status: { type: String, enum: ['available', 'upcoming', 'unavailable'], required: true, index: true },
  zone: { type: mongoose.Schema.Types.ObjectId, ref: 'CoverageZone', default: null },
}, { timestamps: true })

export default mongoose.model('CoverageInquiry', coverageInquirySchema)
