import mongoose from 'mongoose';

const webhookLogSchema = new mongoose.Schema({
  webhookId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['quota_reset', 'payment_confirm'],
    required: true,
  },
  providerId: mongoose.Schema.Types.ObjectId,
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success',
  },
  processedAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // Auto-delete after 24 hours
  },
});

export default mongoose.models.WebhookLog || mongoose.model('WebhookLog', webhookLogSchema);
