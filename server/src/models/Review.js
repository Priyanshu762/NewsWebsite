const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    news: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'News',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    likes: {
      type: Number,
      default: 0,
    },
    likedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
reviewSchema.index({ news: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });

// Calculate average rating for news article
reviewSchema.statics.calcAverageRating = async function(newsId) {
  const stats = await this.aggregate([
    {
      $match: { news: newsId }
    },
    {
      $group: {
        _id: '$news',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('News').findByIdAndUpdate(newsId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews
    });
  } else {
    await mongoose.model('News').findByIdAndUpdate(newsId, {
      averageRating: 0,
      numReviews: 0
    });
  }
};

// Update average rating after save
reviewSchema.post('save', function() {
  this.constructor.calcAverageRating(this.news);
});

// Update average rating after delete
reviewSchema.post('remove', function() {
  this.constructor.calcAverageRating(this.news);
});

module.exports = mongoose.model('Review', reviewSchema);
