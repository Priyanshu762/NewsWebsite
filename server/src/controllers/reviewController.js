const Review = require('../models/Review');
const News = require('../models/News');
const { asyncHandler, AppError } = require('../utils/errorHandler');
const mongoose = require('mongoose');

// @desc    Get all reviews for a news article
// @route   GET /api/reviews/news/:newsId
// @access  Public
exports.getNewsReviews = asyncHandler(async (req, res) => {
  const { newsId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sort = req.query.sort || '-createdAt'; // -createdAt, rating, -rating, likes

  const skip = (page - 1) * limit;

  const reviews = await Review.find({ news: newsId })
    .populate('user', 'name avatar')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments({ news: newsId });

  res.status(200).json({
    success: true,
    data: {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
exports.createReview = asyncHandler(async (req, res, next) => {
  const { newsId, rating, comment } = req.body;

  // Check if news exists
  const news = await News.findById(newsId);
  if (!news) {
    return next(new AppError('News article not found', 404));
  }

  // Check if user already reviewed this article
  const existingReview = await Review.findOne({
    news: newsId,
    user: req.user._id,
  });

  if (existingReview) {
    return next(new AppError('You have already reviewed this article', 400));
  }

  // Create review
  const review = await Review.create({
    news: newsId,
    user: req.user._id,
    rating,
    comment,
  });

  // Populate user data
  await review.populate('user', 'name avatar');

  res.status(201).json({
    success: true,
    data: { review },
  });
});

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = asyncHandler(async (req, res, next) => {
  const { rating, comment } = req.body;

  let review = await Review.findById(req.params.id);

  if (!review) {
    return next(new AppError('Review not found', 404));
  }

  // Check ownership
  if (review.user.toString() !== req.user._id.toString()) {
    return next(new AppError('Not authorized to update this review', 403));
  }

  // Update review
  review.rating = rating || review.rating;
  review.comment = comment || review.comment;
  review.isEdited = true;
  review.editedAt = Date.now();

  await review.save();
  await review.populate('user', 'name avatar');

  res.status(200).json({
    success: true,
    data: { review },
  });
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return next(new AppError('Review not found', 404));
  }

  // Check ownership or admin
  if (
    review.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    return next(new AppError('Not authorized to delete this review', 403));
  }

  const newsId = review.news;
  await review.deleteOne();

  // Recalculate average rating
  await Review.calcAverageRating(newsId);

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Like a review
// @route   POST /api/reviews/:id/like
// @access  Private
exports.likeReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return next(new AppError('Review not found', 404));
  }

  const userId = req.user._id;
  const alreadyLiked = review.likedBy.includes(userId);

  if (alreadyLiked) {
    // Unlike
    review.likedBy = review.likedBy.filter(
      (id) => id.toString() !== userId.toString()
    );
    review.likes = Math.max(0, review.likes - 1);
  } else {
    // Like
    review.likedBy.push(userId);
    review.likes += 1;
  }

  await review.save();

  res.status(200).json({
    success: true,
    data: {
      likes: review.likes,
      isLiked: !alreadyLiked,
    },
  });
});

// @desc    Get user's reviews
// @route   GET /api/reviews/user/:userId
// @access  Public
exports.getUserReviews = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const reviews = await Review.find({ user: userId })
    .populate('news', 'title slug imageUrl category')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments({ user: userId });

  res.status(200).json({
    success: true,
    data: {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get review statistics for a news article
// @route   GET /api/reviews/stats/:newsId
// @access  Public
exports.getReviewStats = asyncHandler(async (req, res) => {
  const { newsId } = req.params;

  const stats = await Review.aggregate([
    { $match: { news: mongoose.Types.ObjectId(newsId) } },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
  ]);

  const ratingDistribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  stats.forEach((stat) => {
    ratingDistribution[stat._id] = stat.count;
  });

  const totalReviews = stats.reduce((sum, stat) => sum + stat.count, 0);
  const avgRating = totalReviews > 0
    ? stats.reduce((sum, stat) => sum + stat._id * stat.count, 0) / totalReviews
    : 0;

  res.status(200).json({
    success: true,
    data: {
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviews,
      ratingDistribution,
    },
  });
});
