import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema({
  providerNumber: {
    type: Number,
    required: true,
    unique: true,
    min: 1,
    max: 8,
  },
  name: String,
  monthlyQuota: {
    type: Number,
    default: 10,
  },
  leadsReceivedThisMonth: {
    type: Number,
    default: 0,
  },
  lastQuotaReset: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Provider || mongoose.model('Provider', providerSchema);
