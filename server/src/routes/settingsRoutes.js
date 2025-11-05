const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { protect, restrictTo } = require('../middlewares/auth');

// Public routes
router.get('/seo', settingsController.getSEOSettings);
router.get('/:key', settingsController.getSettingByKey);

// Protected routes (Admin only)
router.use(protect, restrictTo('admin'));

router.get('/', settingsController.getAllSettings);
router.get('/notifications', settingsController.getNotificationSettings);
router.put('/:key', settingsController.updateSetting);
router.post('/bulk', settingsController.bulkUpdateSettings);
router.delete('/:key', settingsController.deleteSetting);

module.exports = router;
