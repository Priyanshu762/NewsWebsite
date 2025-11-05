const SystemLog = require('../models/SystemLog');
const { asyncHandler } = require('../utils/errorHandler');
const { AppError } = require('../utils/errorHandler');

// @desc    Get all system logs
// @route   GET /api/logs
// @access  Private/Admin
exports.getAllLogs = asyncHandler(async (req, res) => {
  const { type, startDate, endDate, page = 1, limit = 50 } = req.query;

  // Build query
  const query = {};
  if (type) {
    query.type = type;
  }
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  // Execute query with pagination
  const logs = await SystemLog.find(query)
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .populate('userId', 'name email');

  const count = await SystemLog.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: logs.length,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    data: { logs },
  });
});

// @desc    Get log by ID
// @route   GET /api/logs/:id
// @access  Private/Admin
exports.getLogById = asyncHandler(async (req, res, next) => {
  const log = await SystemLog.findById(req.params.id).populate('userId', 'name email');

  if (!log) {
    return next(new AppError('Log not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { log },
  });
});

// @desc    Create system log
// @route   POST /api/logs
// @access  Private
exports.createLog = asyncHandler(async (req, res) => {
  const { type, message, details } = req.body;

  const log = await SystemLog.create({
    type,
    message,
    details,
    userId: req.user?._id,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
    path: req.originalUrl,
    method: req.method,
  });

  res.status(201).json({
    status: 'success',
    data: { log },
  });
});

// @desc    Delete old logs
// @route   DELETE /api/logs/cleanup
// @access  Private/Admin
exports.cleanupLogs = asyncHandler(async (req, res) => {
  const { days = 30 } = req.body;

  const deleteBefore = new Date();
  deleteBefore.setDate(deleteBefore.getDate() - days);

  const result = await SystemLog.deleteMany({
    createdAt: { $lt: deleteBefore },
  });

  res.status(200).json({
    status: 'success',
    message: `Deleted ${result.deletedCount} old logs`,
    data: { deletedCount: result.deletedCount },
  });
});

// @desc    Get log statistics
// @route   GET /api/logs/stats
// @access  Private/Admin
exports.getLogStats = asyncHandler(async (req, res) => {
  const stats = await SystemLog.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
      },
    },
  ]);

  const totalLogs = await SystemLog.countDocuments();

  res.status(200).json({
    status: 'success',
    data: {
      total: totalLogs,
      byType: stats,
    },
  });
});
