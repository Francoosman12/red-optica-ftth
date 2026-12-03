import mongoose from 'mongoose'

const installationRequestSchema = new mongoose.Schema({
  requestNumber: { type: String, unique: true, index: true },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  customerRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
  coverageInquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'CoverageInquiry', default: null, index: true },
  customer: {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    dni: { type: String, required: true, trim: true, maxlength: 20 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
  },
  address: {
    street: { type: String, required: true, trim: true, maxlength: 160 },
    number: { type: String, required: true, trim: true, maxlength: 20 },
    neighborhood: { type: String, trim: true, maxlength: 120, default: '' },
    city: { type: String, required: true, trim: true, maxlength: 120 },
    reference: { type: String, trim: true, maxlength: 500, default: '' },
    coordinates: { type: [Number] },
  },
  contactPreference: { type: String, enum: ['whatsapp', 'phone', 'email'], default: 'whatsapp' },
  consent: { type: Boolean, required: true, validate: (value) => value === true },
  status: { type: String, enum: ['new', 'review', 'contacted', 'feasibility', 'approved', 'scheduled', 'installed', 'rejected'], default: 'new', index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  observations: [{ author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, text: { type: String, maxlength: 2000 }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true })

installationRequestSchema.pre('validate', function assignRequestNumber() {
  if (!this.requestNumber) this.requestNumber = `RO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
})

export default mongoose.model('InstallationRequest', installationRequestSchema)
