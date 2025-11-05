const { AppError, asyncHandler } = require('../utils/errorHandler');
const Analytics = require('../models/Analytics');
const News = require('../models/News');

// @desc    Track analytics event
// @route   POST /api/analytics/track
// @access  Private
exports.trackEvent = asyncHandler(async (req, res) => {
  const { newsId, event, readTime, scrollDepth, deviceType, source, metadata } = req.body;

  const analyticsData = {
    newsId,
    userId: req.user?._id,
    sessionId: req.sessionId || req.headers['x-session-id'] || 'anonymous',
    event,
    readTime,
    scrollDepth,
    deviceType,
    source,
    metadata,
  };

  await Analytics.create(analyticsData);

  res.status(201).json({
    status: 'success',
    message: 'Event tracked successfully',
  });
});

// @desc    Get analytics dashboard data
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
exports.getDashboard = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
  }

  // Total views
  const totalViews = await Analytics.countDocuments({
    event: 'view',
    ...dateFilter,
  });

  // Total reads
  const totalReads = await Analytics.countDocuments({
    event: 'read',
    ...dateFilter,
  });

  // Average read time
  const avgReadTimeResult = await Analytics.aggregate([
    {
      $match: {
        event: 'read',
        readTime: { $gt: 0 },
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: null,
        avgReadTime: { $avg: '$readTime' },
      },
    },
  ]);

  const avgReadTime = avgReadTimeResult.length > 0
    ? Math.round(avgReadTimeResult[0].avgReadTime)
    : 0;

  // Most viewed news
  const mostViewedNews = await Analytics.aggregate([
    {
      $match: {
        event: 'view',
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: '$newsId',
        viewCount: { $sum: 1 },
      },
    },
    { $sort: { viewCount: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'news',
        localField: '_id',
        foreignField: '_id',
        as: 'news',
      },
    },
    { $unwind: '$news' },
    {
      $project: {
        _id: 1,
        viewCount: 1,
        title: '$news.title',
        slug: '$news.slug',
        category: '$news.category',
      },
    },
  ]);

  // Category performance
  const categoryStats = await News.aggregate([
    {
      $match: {
        isPublished: true,
      },
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalViews: { $sum: '$views' },
        totalLikes: { $sum: '$likes' },
        avgViews: { $avg: '$views' },
      },
    },
    { $sort: { totalViews: -1 } },
  ]);

  // Views by date
  const viewsByDate = await Analytics.aggregate([
    {
      $match: {
        event: 'view',
        ...dateFilter,
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      overview: {
        totalViews,
        totalReads,
        avgReadTime,
      },
      mostViewedNews,
      categoryStats,
      viewsByDate,
    },
  });
});

// @desc    Get news analytics
// @route   GET /api/analytics/news/:newsId
// @access  Private/Admin
exports.getNewsAnalytics = asyncHandler(async (req, res, next) => {
  const { newsId } = req.params;

  const news = await News.findById(newsId);
  if (!news) {
    return next(new AppError('News not found', 404));
  }

  // Total events
  const eventCounts = await Analytics.aggregate([
    { $match: { newsId: news._id } },
    {
      $group: {
        _id: '$event',
        count: { $sum: 1 },
      },
    },
  ]);

  // Average read time
  const avgReadTimeResult = await Analytics.aggregate([
    {
      $match: {
        newsId: news._id,
        event: 'read',
        readTime: { $gt: 0 },
      },
    },
    {
      $group: {
        _id: null,
        avgReadTime: { $avg: '$readTime' },
        totalReadTime: { $sum: '$readTime' },
      },
    },
  ]);

  // Device breakdown
  const deviceBreakdown = await Analytics.aggregate([
    {
      $match: {
        newsId: news._id,
        deviceType: { $exists: true },
      },
    },
    {
      $group: {
        _id: '$deviceType',
        count: { $sum: 1 },
      },
    },
  ]);

  // Views over time
  const viewsOverTime = await Analytics.aggregate([
    {
      $match: {
        newsId: news._id,
        event: 'view',
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      news: {
        id: news._id,
        title: news.title,
        slug: news.slug,
        views: news.views,
        likes: news.likes,
      },
      eventCounts,
      avgReadTime: avgReadTimeResult.length > 0
        ? avgReadTimeResult[0].avgReadTime
        : 0,
      deviceBreakdown,
      viewsOverTime,
    },
  });
});
