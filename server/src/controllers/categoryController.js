const Category = require('../models/Category');
const News = require('../models/News');
const { asyncHandler } = require('../utils/errorHandler');
const { AppError } = require('../utils/errorHandler');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });

  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: { categories },
  });
});

// @desc    Get category by slug
// @route   GET /api/categories/:slug
// @access  Public
exports.getCategoryBySlug = asyncHandler(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { category },
  });
});

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;

  // Generate slug from name
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

  // Check if category already exists
  const existingCategory = await Category.findOne({ slug });
  if (existingCategory) {
    return next(new AppError('Category with this name already exists', 400));
  }

  const category = await Category.create({
    name,
    slug,
    description,
  });

  res.status(201).json({
    status: 'success',
    data: { category },
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = asyncHandler(async (req, res, next) => {
  const { name, description, isActive } = req.body;
  
  const updateData = {};
  if (name) {
    updateData.name = name;
    updateData.slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
  }
  if (description !== undefined) updateData.description = description;
  if (isActive !== undefined) updateData.isActive = isActive;

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  );

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { category },
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  // Check if category is being used
  const articlesCount = await News.countDocuments({ category: req.params.id });
  if (articlesCount > 0) {
    return next(new AppError('Cannot delete category that is being used by articles', 400));
  }

  await category.deleteOne();

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get category article count
// @route   GET /api/categories/:id/count
// @access  Public
exports.getCategoryCount = asyncHandler(async (req, res, next) => {
  const count = await News.countDocuments({ 
    category: req.params.id,
    isPublished: true 
  });

  res.status(200).json({
    status: 'success',
    data: { count },
  });
});
