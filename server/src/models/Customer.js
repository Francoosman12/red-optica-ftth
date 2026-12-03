import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema({
  customerNumber: { type: String, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  sourceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'InstallationRequest', unique: true, sparse: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  dni: { type: String, required: true, trim: true, maxlength: 20 },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 180 },
  address: { street: String, number: String, neighborhood: String, city: String, coordinates: { type: [Number] } },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
  serviceStatus: { type: String, enum: ['pending', 'active', 'suspended', 'cancelled'], default: 'pending', index: true },
  dueDay: { type: Number, min: 1, max: 28, default: 10 },
  notes: { type: String, maxlength: 2000, default: '' },
}, { timestamps: true })

customerSchema.pre('validate', function assignCustomerNumber() {
  if (!this.customerNumber) this.customerNumber = `CLI-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`
})

export default mongoose.model('Customer', customerSchema)
