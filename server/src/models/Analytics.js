const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    newsId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    sessionId: {
      type: String,
      required: true,
    },
    event: {
      type: String,
      enum: ['view', 'read', 'share', 'bookmark', 'comment', 'like'],
      required: true,
    },
    readTime: {
      type: Number, // in seconds
      default: 0,
    },
    scrollDepth: {
      type: Number, // percentage (0-100)
      default: 0,
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop'],
    },
    source: {
      type: String, // referrer URL or source
    },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for aggregation and queries
analyticsSchema.index({ newsId: 1, event: 1 });
analyticsSchema.index({ userId: 1 });
analyticsSchema.index({ createdAt: -1 });
analyticsSchema.index({ newsId: 1, createdAt: -1 });
analyticsSchema.index({ event: 1, createdAt: -1 });

// TTL index to auto-delete old analytics after 90 days (optional)
// analyticsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('Analytics', analyticsSchema);
