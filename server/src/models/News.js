const mongoose = require('mongoose');
const slugify = require('slugify');

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: Map,
      of: String,
      required: [true, 'Title is required'],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    description: {
      type: Map,
      of: String,
      required: [true, 'Description is required'],
    },
    content: {
      type: Map,
      of: String,
      required: [true, 'Content is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'politics',
        'business',
        'technology',
        'sports',
        'entertainment',
        'health',
        'science',
        'world',
        'local',
        'opinion',
      ],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'en',
    },
    readTime: {
      type: Number, // in minutes
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        text: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    relatedNews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'News',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for performance
newsSchema.index({ slug: 1 }, { unique: true });
newsSchema.index({ category: 1, isPublished: 1 });
newsSchema.index({ tags: 1 });
newsSchema.index({ author: 1 });
newsSchema.index({ createdAt: -1 });
newsSchema.index({ views: -1 });
newsSchema.index({ isPublished: 1, publishedAt: -1 });

// Calculate read time before saving
newsSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    const defaultLang = this.language || 'en';
    const content = this.content.get(defaultLang) || '';
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    this.readTime = Math.ceil(wordCount / wordsPerMinute);
  }

  // Generate slug from title
  if (this.isModified('title')) {
    const defaultLang = this.language || 'en';
    const title = this.title.get(defaultLang) || '';
    this.slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now();
  }

  // Set publishedAt when publishing
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  next();
});

// Virtual for comment count
newsSchema.virtual('commentCount').get(function () {
  return this.comments.length;
});

module.exports = mongoose.model('News', newsSchema);
