const { AppError, asyncHandler } = require('../utils/errorHandler');
const News = require('../models/News');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const Timeline = require('../models/Timeline');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getDashboardStats = asyncHandler(async (req, res, next) => {
  const [
    totalArticles,
    totalUsers,
    totalViews,
    totalLikes,
    publishedArticles,
    draftArticles,
    adminUsers,
    regularUsers,
  ] = await Promise.all([
    News.countDocuments(),
    User.countDocuments(),
    News.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
    News.aggregate([{ $group: { _id: null, total: { $sum: '$likes' } } }]),
    News.countDocuments({ isPublished: true }),
    News.countDocuments({ isPublished: false }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ role: 'user' }),
  ]);

  // Get recent articles (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentArticles = await News.countDocuments({
    createdAt: { $gte: thirtyDaysAgo },
  });

  // Get recent users (last 30 days)
  const recentUsers = await User.countDocuments({
    createdAt: { $gte: thirtyDaysAgo },
  });

  // Calculate growth percentages (mock for now)
  const articlesGrowth = totalArticles > 0 ? ((recentArticles / totalArticles) * 100).toFixed(1) : '0';
  const usersGrowth = totalUsers > 0 ? ((recentUsers / totalUsers) * 100).toFixed(1) : '0';

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalArticles,
        totalUsers,
        totalViews: totalViews[0]?.total || 0,
        totalLikes: totalLikes[0]?.total || 0,
        publishedArticles,
        draftArticles,
        adminUsers,
        regularUsers,
        articlesGrowth: `+${articlesGrowth}%`,
        usersGrowth: `+${usersGrowth}%`,
        viewsGrowth: '+23%', // Mock data
        likesGrowth: '+15%', // Mock data
      },
    },
  });
});

// @desc    Get all articles for management
// @route   GET /api/admin/articles
// @access  Private/Admin
exports.getAllArticles = asyncHandler(async (req, res, next) => {
  const { status, category, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status === 'published') query.isPublished = true;
  if (status === 'draft') query.isPublished = false;
  if (category) query.category = category;

  const skip = (page - 1) * limit;

  const [articles, total] = await Promise.all([
    News.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    News.countDocuments(query),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      articles,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Create new article (admin)
// @route   POST /api/admin/articles
// @access  Private/Admin
exports.createArticle = asyncHandler(async (req, res, next) => {
  const { title, description, content, category, tags, isPublished, imageUrl, language } = req.body;

  const article = await News.create({
    title: title || { en: req.body.titleEn || 'Untitled' },
    description: description || { en: req.body.descriptionEn || '' },
    content: content || { en: req.body.contentEn || '' },
    category: category || 'general',
    tags: tags || [],
    author: req.user._id,
    isPublished: isPublished || false,
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
    language: language || 'en',
  });

  res.status(201).json({
    status: 'success',
    data: { article },
  });
});

// @desc    Update article
// @route   PUT /api/admin/articles/:id
// @access  Private/Admin
exports.updateArticle = asyncHandler(async (req, res, next) => {
  const article = await News.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!article) {
    return next(new AppError('Article not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { article },
  });
});

// @desc    Delete article
// @route   DELETE /api/admin/articles/:id
// @access  Private/Admin
exports.deleteArticle = asyncHandler(async (req, res, next) => {
  const article = await News.findByIdAndDelete(req.params.id);

  if (!article) {
    return next(new AppError('Article not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get all users for management
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const { role, page = 1, limit = 20 } = req.query;

  const query = {};
  if (role) query.role = role;

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      users,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Update user role
// @route   PATCH /api/admin/users/:id/role
// @access  Private/Admin
exports.updateUserRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;

  if (!['user', 'admin'].includes(role)) {
    return next(new AppError('Invalid role', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select('-password -refreshToken');

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get analytics overview
// @route   GET /api/admin/analytics/overview
// @access  Private/Admin
exports.getAnalyticsOverview = asyncHandler(async (req, res, next) => {
  const { period = '7d' } = req.query;

  let startDate;
  const now = new Date();

  switch (period) {
    case '24h':
      startDate = new Date(now - 24 * 60 * 60 * 1000);
      break;
    case '7d':
      startDate = new Date(now - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startDate = new Date(now - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now - 7 * 24 * 60 * 60 * 1000);
  }

  const analytics = await Analytics.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        views: { $sum: { $cond: [{ $eq: ['$event', 'view'] }, 1, 0] } },
        reads: { $sum: { $cond: [{ $eq: ['$event', 'read'] }, 1, 0] } },
        shares: { $sum: { $cond: [{ $eq: ['$event', 'share'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: { analytics },
  });
});

// @desc    Clear application cache (mock)
// @route   POST /api/admin/cache/clear
// @access  Private/Admin
exports.clearCache = asyncHandler(async (req, res, next) => {
  // In production, this would clear Redis/Memcached
  res.status(200).json({
    status: 'success',
    message: 'Cache cleared successfully',
  });
});

// @desc    Export data
// @route   GET /api/admin/export/:type
// @access  Private/Admin
exports.exportData = asyncHandler(async (req, res, next) => {
  const { type } = req.params; // 'articles', 'users', 'analytics'

  let data;
  switch (type) {
    case 'articles':
      data = await News.find().populate('author', 'name email');
      break;
    case 'users':
      data = await User.find().select('-password -refreshToken');
      break;
    case 'analytics':
      data = await Analytics.find().limit(10000);
      break;
    default:
      return next(new AppError('Invalid export type', 400));
  }

  res.status(200).json({
    status: 'success',
    data: { [type]: data, exportedAt: new Date() },
  });
});

// @desc    Toggle article featured status
// @route   PATCH /api/admin/articles/:id/featured
// @access  Private/Admin
exports.toggleFeatured = asyncHandler(async (req, res, next) => {
  const article = await News.findById(req.params.id);

  if (!article) {
    return next(new AppError('Article not found', 404));
  }

  article.isFeatured = !article.isFeatured;
  await article.save();

  res.status(200).json({
    status: 'success',
    data: { article },
  });
});

// @desc    Get featured articles
// @route   GET /api/admin/articles/featured
// @access  Private/Admin
exports.getFeaturedArticles = asyncHandler(async (req, res, next) => {
  const articles = await News.find({ isPublished: true })
    .select('title slug isFeatured views createdAt')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: articles.length,
    data: { articles },
  });
});

// @desc    Get all timelines (admin)
// @route   GET /api/admin/timelines
// @access  Private/Admin
exports.getAllTimelines = asyncHandler(async (req, res, next) => {
  const timelines = await Timeline.find()
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: timelines.length,
    data: { timelines },
  });
});

// @desc    Create timeline
// @route   POST /api/admin/timelines
// @access  Private/Admin
exports.createTimeline = asyncHandler(async (req, res, next) => {
  console.log('Creating timeline with body:', req.body);
  
  const { topicId, topicName, description, category, imageUrl, events } = req.body;

  const timeline = await Timeline.create({
    topicId,
    topicName,
    description,
    category,
    imageUrl,
    events: events || [],
  });

  res.status(201).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Update timeline
// @route   PUT /api/admin/timelines/:id
// @access  Private/Admin
exports.updateTimeline = asyncHandler(async (req, res, next) => {
  const timeline = await Timeline.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Delete timeline
// @route   DELETE /api/admin/timelines/:id
// @access  Private/Admin
exports.deleteTimeline = asyncHandler(async (req, res, next) => {
  const timeline = await Timeline.findByIdAndDelete(req.params.id);

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

