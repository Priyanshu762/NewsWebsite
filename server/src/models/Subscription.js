const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['category', 'tag', 'author', 'timeline'],
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notificationPreferences: {
      email: {
        type: Boolean,
        default: true,
      },
      push: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate subscriptions
subscriptionSchema.index({ user: 1, type: 1, value: 1 }, { unique: true });
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ type: 1, value: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
