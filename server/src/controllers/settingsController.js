const Settings = require('../models/Settings');
const { asyncHandler } = require('../utils/errorHandler');
const { AppError } = require('../utils/errorHandler');

// @desc    Get all settings
// @route   GET /api/settings
// @access  Private/Admin
exports.getAllSettings = asyncHandler(async (req, res) => {
  const { category } = req.query;

  const query = category ? { category } : {};
  const settings = await Settings.find(query).sort({ key: 1 });

  // Convert to object format
  const settingsObject = {};
  settings.forEach(setting => {
    settingsObject[setting.key] = setting.value;
  });

  res.status(200).json({
    status: 'success',
    results: settings.length,
    data: { settings: settingsObject, raw: settings },
  });
});

// @desc    Get setting by key
// @route   GET /api/settings/:key
// @access  Public
exports.getSettingByKey = asyncHandler(async (req, res, next) => {
  const setting = await Settings.findOne({ key: req.params.key });

  if (!setting) {
    return next(new AppError('Setting not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { setting: setting.value },
  });
});

// @desc    Update or create setting
// @route   PUT /api/settings/:key
// @access  Private/Admin
exports.updateSetting = asyncHandler(async (req, res) => {
  const { value, category, description } = req.body;

  const setting = await Settings.findOneAndUpdate(
    { key: req.params.key },
    {
      key: req.params.key,
      value,
      category,
      description,
      updatedBy: req.user._id,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  res.status(200).json({
    status: 'success',
    data: { setting },
  });
});

// @desc    Bulk update settings
// @route   POST /api/settings/bulk
// @access  Private/Admin
exports.bulkUpdateSettings = asyncHandler(async (req, res) => {
  const { settings, category } = req.body;

  if (!settings || typeof settings !== 'object') {
    return next(new AppError('Settings must be an object', 400));
  }

  const operations = Object.entries(settings).map(([key, value]) => ({
    updateOne: {
      filter: { key },
      update: {
        $set: {
          key,
          value,
          category: category || 'general',
          updatedBy: req.user._id,
        },
      },
      upsert: true,
    },
  }));

  await Settings.bulkWrite(operations);

  res.status(200).json({
    status: 'success',
    message: 'Settings updated successfully',
  });
});

// @desc    Delete setting
// @route   DELETE /api/settings/:key
// @access  Private/Admin
exports.deleteSetting = asyncHandler(async (req, res, next) => {
  const setting = await Settings.findOneAndDelete({ key: req.params.key });

  if (!setting) {
    return next(new AppError('Setting not found', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// @desc    Get SEO settings
// @route   GET /api/settings/seo
// @access  Public
exports.getSEOSettings = asyncHandler(async (req, res) => {
  const seoSettings = await Settings.find({ category: 'seo' });

  const seoObject = {};
  seoSettings.forEach(setting => {
    seoObject[setting.key] = setting.value;
  });

  res.status(200).json({
    status: 'success',
    data: { seo: seoObject },
  });
});

// @desc    Get notification settings
// @route   GET /api/settings/notifications
// @access  Private/Admin
exports.getNotificationSettings = asyncHandler(async (req, res) => {
  const notificationSettings = await Settings.find({ category: 'notifications' });

  const notifObject = {};
  notificationSettings.forEach(setting => {
    notifObject[setting.key] = setting.value;
  });

  res.status(200).json({
    status: 'success',
    data: { notifications: notifObject },
  });
});
