const { AppError, asyncHandler } = require('../utils/errorHandler');
const Subscription = require('../models/Subscription');
const News = require('../models/News');

// @desc    Get user subscriptions
// @route   GET /api/subscriptions
// @access  Private
exports.getSubscriptions = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.find({
    user: req.user._id,
    isActive: true,
  }).lean();

  res.status(200).json({
    status: 'success',
    data: { subscriptions },
  });
});

// @desc    Create subscription
// @route   POST /api/subscriptions
// @access  Private
exports.createSubscription = asyncHandler(async (req, res, next) => {
  const { type, value, notificationPreferences } = req.body;

  // Check if subscription already exists
  const existing = await Subscription.findOne({
    user: req.user._id,
    type,
    value,
  });

  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
      return res.status(200).json({
        status: 'success',
        data: { subscription: existing },
      });
    }
    return next(new AppError('Subscription already exists', 400));
  }

  const subscription = await Subscription.create({
    user: req.user._id,
    type,
    value,
    notificationPreferences: notificationPreferences || {},
  });

  res.status(201).json({
    status: 'success',
    data: { subscription },
  });
});

// @desc    Update subscription
// @route   PUT /api/subscriptions/:id
// @access  Private
exports.updateSubscription = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!subscription) {
    return next(new AppError('Subscription not found', 404));
  }

  const { isActive, notificationPreferences } = req.body;

  if (isActive !== undefined) subscription.isActive = isActive;
  if (notificationPreferences) {
    subscription.notificationPreferences = {
      ...subscription.notificationPreferences,
      ...notificationPreferences,
    };
  }

  await subscription.save();

  res.status(200).json({
    status: 'success',
    data: { subscription },
  });
});

// @desc    Delete subscription
// @route   DELETE /api/subscriptions/:id
// @access  Private
exports.deleteSubscription = asyncHandler(async (req, res, next) => {
  const subscription = await Subscription.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!subscription) {
    return next(new AppError('Subscription not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get news based on subscriptions
// @route   GET /api/subscriptions/feed
// @access  Private
exports.getSubscriptionFeed = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  // Get active subscriptions
  const subscriptions = await Subscription.find({
    user: req.user._id,
    isActive: true,
  }).lean();

  if (subscriptions.length === 0) {
    return res.status(200).json({
      status: 'success',
      data: {
        news: [],
        pagination: { page: 1, limit, total: 0, pages: 0 },
      },
    });
  }

  // Build filter based on subscriptions
  const filters = subscriptions.map((sub) => {
    switch (sub.type) {
      case 'category':
        return { category: sub.value };
      case 'tag':
        return { tags: sub.value };
      case 'author':
        return { author: sub.value };
      default:
        return {};
    }
  });

  const news = await News.find({
    $or: filters,
    isPublished: true,
  })
    .populate('author', 'name avatar')
    .sort({ publishedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  const total = await News.countDocuments({
    $or: filters,
    isPublished: true,
  });

  res.status(200).json({
    status: 'success',
    data: {
      news,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});
