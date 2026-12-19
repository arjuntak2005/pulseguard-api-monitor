const mongoose = require('mongoose');

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Monitor name is required'],
      trim: true,
      maxlength: [100, 'Monitor name cannot exceed 100 characters'],
    },
    url: {
      type: String,
      required: [true, 'Monitor URL is required'],
      trim: true,
    },
    method: {
      type: String,
      enum: ['GET', 'HEAD'],
      default: 'GET',
    },
    intervalSeconds: {
      type: Number,
      enum: [30, 60, 300],
      default: 60,
    },
    expectedStatus: {
      type: Number,
      default: 200,
      min: 100,
      max: 599,
    },
    timeoutMs: {
      type: Number,
      default: 5000,
      min: 500,
      max: 30000,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    currentStatus: {
      type: String,
      enum: ['up', 'down', 'paused', 'pending'],
      default: 'pending',
    },
    consecutiveFailures: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Monitor', monitorSchema);
