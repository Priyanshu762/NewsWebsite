const { AppError, asyncHandler } = require('../utils/errorHandler');
const Timeline = require('../models/Timeline');

// @desc    Get all timelines
// @route   GET /api/timelines
// @access  Public
exports.getAllTimelines = asyncHandler(async (req, res) => {
  const { category, isActive } = req.query;

  const filter = {};
  if (category) filter.category = category;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const timelines = await Timeline.find(filter)
    .sort({ updatedAt: -1 })
    .lean();

  res.status(200).json({
    status: 'success',
    data: { timelines },
  });
});

// @desc    Get timeline by topic ID
// @route   GET /api/timelines/:topicId
// @access  Public
exports.getTimelineByTopicId = asyncHandler(async (req, res, next) => {
  const timeline = await Timeline.findOne({ topicId: req.params.topicId })
    .populate('events.relatedNews', 'title slug imageUrl')
    .lean();

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Create timeline
// @route   POST /api/timelines
// @access  Private/Admin
exports.createTimeline = asyncHandler(async (req, res, next) => {
  const { topicId, topicName, description, category, imageUrl } = req.body;

  // Check if timeline already exists
  const existing = await Timeline.findOne({ topicId });
  if (existing) {
    return next(new AppError('Timeline with this topic ID already exists', 400));
  }

  const timeline = await Timeline.create({
    topicId,
    topicName,
    description,
    category,
    imageUrl,
  });

  res.status(201).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Update timeline
// @route   PUT /api/timelines/:id
// @access  Private/Admin
exports.updateTimeline = asyncHandler(async (req, res, next) => {
  const timeline = await Timeline.findById(req.params.id);

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  const { topicName, description, category, imageUrl, isActive } = req.body;

  if (topicName) timeline.topicName = topicName;
  if (description) timeline.description = description;
  if (category) timeline.category = category;
  if (imageUrl !== undefined) timeline.imageUrl = imageUrl;
  if (isActive !== undefined) timeline.isActive = isActive;

  await timeline.save();

  res.status(200).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Delete timeline
// @route   DELETE /api/timelines/:id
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

// @desc    Add event to timeline
// @route   POST /api/timelines/:id/events
// @access  Private/Admin
exports.addEvent = asyncHandler(async (req, res, next) => {
  const { title, description, date, imageUrl, relatedNews } = req.body;

  const timeline = await Timeline.findById(req.params.id);

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  timeline.events.push({
    title,
    description,
    date,
    imageUrl,
    relatedNews,
  });

  await timeline.save();

  res.status(201).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Update timeline event
// @route   PUT /api/timelines/:id/events/:eventId
// @access  Private/Admin
exports.updateEvent = asyncHandler(async (req, res, next) => {
  const { id, eventId } = req.params;

  const timeline = await Timeline.findById(id);

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  const event = timeline.events.id(eventId);

  if (!event) {
    return next(new AppError('Event not found', 404));
  }

  const { title, description, date, imageUrl, relatedNews } = req.body;

  if (title) event.title = title;
  if (description) event.description = description;
  if (date) event.date = date;
  if (imageUrl !== undefined) event.imageUrl = imageUrl;
  if (relatedNews !== undefined) event.relatedNews = relatedNews;

  await timeline.save();

  res.status(200).json({
    status: 'success',
    data: { timeline },
  });
});

// @desc    Delete timeline event
// @route   DELETE /api/timelines/:id/events/:eventId
// @access  Private/Admin
exports.deleteEvent = asyncHandler(async (req, res, next) => {
  const { id, eventId } = req.params;

  const timeline = await Timeline.findById(id);

  if (!timeline) {
    return next(new AppError('Timeline not found', 404));
  }

  const event = timeline.events.id(eventId);

  if (!event) {
    return next(new AppError('Event not found', 404));
  }

  event.deleteOne();
  await timeline.save();

  res.status(204).json({
    status: 'success',
    data: null,
  });
});
