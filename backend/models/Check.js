const mongoose = require('mongoose');

const FOURTEEN_DAYS_SECONDS = 14 * 24 * 60 * 60;

const checkSchema = new mongoose.Schema({
  monitorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Monitor',
    required: true,
    index: true,
  },
  statusCode: {
    type: Number,
    default: null,
  },
  responseTimeMs: {
    type: Number,
    required: true,
    min: 0,
  },
  isUp: {
    type: Boolean,
    required: true,
  },
  errorMessage: {
    type: String,
    default: null,
  },
  checkedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

checkSchema.index({ checkedAt: 1 }, { expireAfterSeconds: FOURTEEN_DAYS_SECONDS });
checkSchema.index({ monitorId: 1, checkedAt: -1 });

module.exports = mongoose.model('Check', checkSchema);
