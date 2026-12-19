const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  monitorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Monitor',
    required: true,
    index: true,
  },
  startedAt: {
    type: Date,
    default: Date.now,
    required: true,
  },
  resolvedAt: {
    type: Date,
    default: null,
  },
  durationSeconds: {
    type: Number,
    default: null,
    min: 0,
  },
  reason: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['open', 'resolved'],
    default: 'open',
    index: true,
  },
});

incidentSchema.index({ monitorId: 1, startedAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
