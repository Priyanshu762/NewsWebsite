const { AppError, asyncHandler } = require('../utils/errorHandler');
const News = require('../models/News');
const Analytics = require('../models/Analytics');

// Helper function for pagination
const paginate = (page, limit) => {
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  const skip = (pageNum - 1) * limitNum;
  return { page: pageNum, limit: limitNum, skip };
};

// @desc    Get all news with filters
// @route   GET /api/news
// @access  Public
exports.getAllNews = asyncHandler(async (req, res) => {
  const { page, limit, category, tag, language, sort, search, isPublished } = req.query;
  
  const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

  // Build filter object
  const filter = {};
  
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  if (language) filter.language = language;
  
  // Only show published news to non-admin users
  if (isPublished !== undefined) {
    filter.isPublished = isPublished === 'true';
  } else if (!req.user || req.user.role !== 'admin') {
    filter.isPublished = true;
  }

  // Search functionality
  if (search) {
    filter.$or = [
      { 'title.en': { $regex: search, $options: 'i' } },
      { 'description.en': { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  // Sort options
  let sortOptions = {};
  switch (sort) {
    case 'latest':
      sortOptions = { createdAt: -1 };
      break;
    case 'popular':
      sortOptions = { views: -1 };
      break;
    case 'trending':
      sortOptions = { likes: -1, views: -1 };
      break;
    default:
      sortOptions = { publishedAt: -1, createdAt: -1 };
  }

  const news = await News.find(filter)
    .populate('author', 'name avatar')
    .sort(sortOptions)
    .skip(skip)
    .limit(limitNum)
    .lean();

  const total = await News.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    data: {
      news,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get single news by slug
// @route   GET /api/news/:slug
// @access  Public
exports.getNewsBySlug = asyncHandler(async (req, res, next) => {
  const news = await News.findOne({ slug: req.params.slug })
    .populate('author', 'name avatar')
    .populate('relatedNews', 'title slug imageUrl category publishedAt');

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  // Check if published (unless admin)
  if (!news.isPublished && (!req.user || req.user.role !== 'admin')) {
    return next(new AppError('News not found', 404));
  }

  // Increment views
  news.views += 1;
  await news.save({ validateBeforeSave: false });

  // Track analytics
  if (req.sessionId) {
    await Analytics.create({
      newsId: news._id,
      userId: req.user?._id,
      sessionId: req.sessionId,
      event: 'view',
    });
  }

  res.status(200).json({
    status: 'success',
    data: { news },
  });
});

// @desc    Create news
// @route   POST /api/news
// @access  Private/Admin
exports.createNews = asyncHandler(async (req, res) => {
  const newsData = {
    ...req.body,
    author: req.user._id,
  };

  const news = await News.create(newsData);

  res.status(201).json({
    status: 'success',
    data: { news },
  });
});

// @desc    Update news
// @route   PUT /api/news/:id
// @access  Private/Admin
exports.updateNews = asyncHandler(async (req, res, next) => {
  const news = await News.findById(req.params.id);

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  // Update fields
  Object.keys(req.body).forEach((key) => {
    news[key] = req.body[key];
  });

  await news.save();

  res.status(200).json({
    status: 'success',
    data: { news },
  });
});

// @desc    Delete news
// @route   DELETE /api/news/:id
// @access  Private/Admin
exports.deleteNews = asyncHandler(async (req, res, next) => {
  const news = await News.findByIdAndDelete(req.params.id);

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Add comment to news
// @route   POST /api/news/:id/comments
// @access  Private
exports.addComment = asyncHandler(async (req, res, next) => {
  const { text } = req.body;

  const news = await News.findById(req.params.id);

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  news.comments.push({
    user: req.user._id,
    text,
  });

  await news.save();

  // Track analytics
  if (req.sessionId) {
    await Analytics.create({
      newsId: news._id,
      userId: req.user._id,
      sessionId: req.sessionId,
      event: 'comment',
    });
  }

  res.status(201).json({
    status: 'success',
    data: { news },
  });
});

// @desc    Like news
// @route   POST /api/news/:id/like
// @access  Private
exports.likeNews = asyncHandler(async (req, res, next) => {
  const news = await News.findById(req.params.id);

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  news.likes += 1;
  await news.save({ validateBeforeSave: false });

  // Track analytics
  if (req.sessionId) {
    await Analytics.create({
      newsId: news._id,
      userId: req.user._id,
      sessionId: req.sessionId,
      event: 'like',
    });
  }

  res.status(200).json({
    status: 'success',
    data: { likes: news.likes },
  });
});

// @desc    Get featured news
// @route   GET /api/news/featured
// @access  Public
exports.getFeaturedNews = asyncHandler(async (req, res) => {
  const news = await News.find({ isFeatured: true, isPublished: true })
    .populate('author', 'name avatar')
    .sort({ publishedAt: -1 })
    .limit(5)
    .lean();

  res.status(200).json({
    status: 'success',
    data: { news },
  });
});

// @desc    Get personalized news feed
// @route   GET /api/news/personalized
// @access  Private
exports.getPersonalizedFeed = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const { page: pageNum, limit: limitNum, skip } = paginate(page, limit);

  // Get user preferences
  const userCategories = req.user.preferences?.categories || [];
  
  // Get reading history
  const readNewsIds = req.user.readingHistory.map((h) => h.newsId);

  // Build filter
  const filter = {
    isPublished: true,
    _id: { $nin: readNewsIds }, // Exclude already read
  };

  if (userCategories.length > 0) {
    filter.category = { $in: userCategories };
  }

  const news = await News.find(filter)
    .populate('author', 'name avatar')
    .sort({ publishedAt: -1, views: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const total = await News.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    data: {
      news,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});
