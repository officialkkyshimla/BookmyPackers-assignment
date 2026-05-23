import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    required: true,
    enum: ['Service 1', 'Service 2', 'Service 3'],
  },
  description: String,
  assignedProviders: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Provider',
    },
  ],
  status: {
    type: String,
    enum: ['pending', 'assigned', 'contacted', 'closed'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Compound index for duplicate detection (phone + service)
leadSchema.index({ phone: 1, service: 1 }, { unique: true });

export default mongoose.models.Lead || mongoose.model('Lead', leadSchema);
