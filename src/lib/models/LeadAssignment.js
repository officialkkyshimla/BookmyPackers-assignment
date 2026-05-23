import mongoose from 'mongoose';

const leadAssignmentSchema = new mongoose.Schema({
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true,
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Provider',
    required: true,
  },
  service: {
    type: String,
    required: true,
  },
  assignmentType: {
    type: String,
    enum: ['mandatory', 'fair'],
    default: 'fair',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index to prevent duplicate assignments
leadAssignmentSchema.index({ lead: 1, provider: 1 }, { unique: true });

export default mongoose.models.LeadAssignment || mongoose.model('LeadAssignment', leadAssignmentSchema);
