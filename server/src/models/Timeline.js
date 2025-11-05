const mongoose = require('mongoose');

const timelineEventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  imageUrl: {
    type: String,
    default: '',
  },
  relatedNews: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'News',
  },
});

const timelineSchema = new mongoose.Schema(
  {
    topicId: {
      type: String,
      required: [true, 'Topic ID is required'],
      trim: true,
    },
    topicName: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Topic description is required'],
    },
    category: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    events: [timelineEventSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for performance
timelineSchema.index({ topicId: 1 }, { unique: true });
timelineSchema.index({ category: 1 });
timelineSchema.index({ 'events.date': -1 });

// Sort events by date before saving
timelineSchema.pre('save', function (next) {
  if (this.events && this.events.length > 0) {
    this.events.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  next();
});

module.exports = mongoose.model('Timeline', timelineSchema);
