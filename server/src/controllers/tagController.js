const Tag = require('../models/Tag');
const News = require('../models/News');
const { asyncHandler } = require('../utils/errorHandler');
const { AppError } = require('../utils/errorHandler');

// @desc    Get all tags
// @route   GET /api/tags
// @access  Public
exports.getAllTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find({ isActive: true }).sort({ usageCount: -1 });

  res.status(200).json({
    status: 'success',
    results: tags.length,
    data: { tags },
  });
});

// @desc    Get tag by slug
// @route   GET /api/tags/:slug
// @access  Public
exports.getTagBySlug = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findOne({ slug: req.params.slug, isActive: true });

  if (!tag) {
    return next(new AppError('Tag not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { tag },
  });
});

// @desc    Create tag
// @route   POST /api/tags
// @access  Private/Admin
exports.createTag = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  // Generate slug from name
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

  // Check if tag already exists
  const existingTag = await Tag.findOne({ slug });
  if (existingTag) {
    return next(new AppError('Tag with this name already exists', 400));
  }

  const tag = await Tag.create({
    name,
    slug,
  });

  res.status(201).json({
    status: 'success',
    data: { tag },
  });
});

// @desc    Update tag
// @route   PUT /api/tags/:id
// @access  Private/Admin
exports.updateTag = asyncHandler(async (req, res, next) => {
  const { name, isActive } = req.body;
  
  const updateData = {};
  if (name) {
    updateData.name = name;
    updateData.slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
  }
  if (isActive !== undefined) updateData.isActive = isActive;

  const tag = await Tag.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  );

  if (!tag) {
    return next(new AppError('Tag not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { tag },
  });
});

// @desc    Delete tag
// @route   DELETE /api/tags/:id
// @access  Private/Admin
exports.deleteTag = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    return next(new AppError('Tag not found', 404));
  }

  // Remove tag from all articles
  await News.updateMany(
    { tags: req.params.id },
    { $pull: { tags: req.params.id } }
  );

  await tag.deleteOne();

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Increment tag usage count
// @route   POST /api/tags/:id/increment
// @access  Private
exports.incrementTagUsage = asyncHandler(async (req, res, next) => {
  const tag = await Tag.findByIdAndUpdate(
    req.params.id,
    { $inc: { usageCount: 1 } },
    { new: true }
  );

  if (!tag) {
    return next(new AppError('Tag not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { tag },
  });
});
