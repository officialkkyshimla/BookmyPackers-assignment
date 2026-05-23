import mongoose from 'mongoose';

const allocationStateSchema = new mongoose.Schema({
  service: {
    type: String,
    required: true,
    enum: ['Service 1', 'Service 2', 'Service 3'],
  },
  poolName: {
    type: String,
    required: true,
  },
  lastAssignedProviderIndex: {
    type: Number,
    default: 0,
  },
  providers: [
    {
      providerNumber: Number,
      _id: mongoose.Schema.Types.ObjectId,
    },
  ],
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

allocationStateSchema.index({ service: 1, poolName: 1 }, { unique: true });

export default mongoose.models.AllocationState || mongoose.model('AllocationState', allocationStateSchema);
