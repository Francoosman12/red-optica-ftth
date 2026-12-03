import mongoose from 'mongoose'

const supportTicketSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  subject: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  status: { type: String, enum: ['open', 'in_progress', 'waiting', 'resolved', 'closed'], default: 'open', index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  updates: [{ author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, message: { type: String, maxlength: 2000 }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true })

export default mongoose.model('SupportTicket', supportTicketSchema)
