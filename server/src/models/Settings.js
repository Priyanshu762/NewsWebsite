const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Settings key is required'],
      unique: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    category: {
      type: String,
      enum: ['seo', 'notifications', 'general', 'analytics'],
      default: 'general',
    },
    description: {
      type: String,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
settingsSchema.index({ key: 1 });
settingsSchema.index({ category: 1 });

const Settings = mongoose.model('Settings', settingsSchema);

module.exports = Settings;
