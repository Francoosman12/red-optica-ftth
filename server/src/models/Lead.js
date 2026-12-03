import mongoose from 'mongoose'

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  email: { type: String, trim: true, lowercase: true, maxlength: 180 },
  source: { type: String, enum: ['coverage', 'contact', 'business', 'chatbot', 'other'], default: 'other', index: true },
  message: { type: String, trim: true, maxlength: 2000, default: '' },
  consent: { type: Boolean, default: false },
  address: { street: String, number: String, neighborhood: String, city: String, coordinates: { type: [Number] } },
  status: { type: String, enum: ['new', 'contacted', 'qualified', 'closed'], default: 'new', index: true },
  notes: { type: String, default: '' },
}, { timestamps: true })

export default mongoose.model('Lead', leadSchema)
