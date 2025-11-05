const { AppError, asyncHandler } = require('../utils/errorHandler');
const User = require('../models/User');
const News = require('../models/News');
const Analytics = require('../models/Analytics');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar, preferences } = req.body;

  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (avatar) user.avatar = avatar;
  if (preferences) user.preferences = { ...user.preferences, ...preferences };

  await user.save();

  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

// @desc    Add bookmark
// @route   POST /api/users/bookmarks/:newsId
// @access  Private
exports.addBookmark = asyncHandler(async (req, res, next) => {
  const { newsId } = req.params;

  const news = await News.findById(newsId);
  if (!news) {
    return next(new AppError('News not found', 404));
  }

  const user = await User.findById(req.user._id);

  if (user.bookmarks.includes(newsId)) {
    return next(new AppError('News already bookmarked', 400));
  }

  user.bookmarks.push(newsId);
  await user.save();

  // Track analytics
  if (req.sessionId) {
    await Analytics.create({
      newsId,
      userId: user._id,
      sessionId: req.sessionId,
      event: 'bookmark',
    });
  }

  res.status(200).json({
    status: 'success',
    data: { bookmarks: user.bookmarks },
  });
});

// @desc    Remove bookmark
// @route   DELETE /api/users/bookmarks/:newsId
// @access  Private
exports.removeBookmark = asyncHandler(async (req, res) => {
  const { newsId } = req.params;

  const user = await User.findById(req.user._id);

  user.bookmarks = user.bookmarks.filter(
    (id) => id.toString() !== newsId
  );

  await user.save();

  res.status(200).json({
    status: 'success',
    data: { bookmarks: user.bookmarks },
  });
});

// @desc    Get bookmarks
// @route   GET /api/users/bookmarks
// @access  Private
exports.getBookmarks = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'bookmarks',
    select: 'title slug imageUrl category publishedAt',
  });

  res.status(200).json({
    status: 'success',
    data: { bookmarks: user.bookmarks },
  });
});

// @desc    Add to reading history
// @route   POST /api/users/history/:newsId
// @access  Private
exports.addToHistory = asyncHandler(async (req, res, next) => {
  const { newsId } = req.params;
  const { readTime } = req.body;

  const news = await News.findById(newsId);
  if (!news) {
    return next(new AppError('News not found', 404));
  }

  const user = await User.findById(req.user._id);

  // Remove if already in history
  user.readingHistory = user.readingHistory.filter(
    (h) => h.newsId.toString() !== newsId
  );

  // Add to history
  user.readingHistory.unshift({
    newsId,
    readAt: new Date(),
    readTime: readTime || 0,
  });

  // Keep only last 100 items
  if (user.readingHistory.length > 100) {
    user.readingHistory = user.readingHistory.slice(0, 100);
  }

  await user.save();

  // Track analytics
  if (req.sessionId && readTime) {
    await Analytics.create({
      newsId,
      userId: user._id,
      sessionId: req.sessionId,
      event: 'read',
      readTime,
    });
  }

  res.status(200).json({
    status: 'success',
    message: 'Added to reading history',
  });
});

// @desc    Get reading history
// @route   GET /api/users/history
// @access  Private
exports.getHistory = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'readingHistory.newsId',
    select: 'title slug imageUrl category publishedAt',
  });

  res.status(200).json({
    status: 'success',
    data: { history: user.readingHistory },
  });
});

// @desc    Clear reading history
// @route   DELETE /api/users/history
// @access  Private
exports.clearHistory = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.readingHistory = [];
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Reading history cleared',
  });
});
