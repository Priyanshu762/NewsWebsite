const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['error', 'warning', 'info', 'success'],
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Log message is required'],
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    path: {
      type: String,
    },
    method: {
      type: String,
    },
    statusCode: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
systemLogSchema.index({ type: 1, createdAt: -1 });
systemLogSchema.index({ createdAt: -1 });
systemLogSchema.index({ userId: 1 });

// Auto-delete logs older than 90 days
systemLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

const SystemLog = mongoose.model('SystemLog', systemLogSchema);

module.exports = SystemLog;
