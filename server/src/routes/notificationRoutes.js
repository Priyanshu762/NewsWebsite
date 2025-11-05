const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect, restrictTo } = require('../middlewares/auth');

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(notificationController.getNotifications)
  .delete(notificationController.deleteAllNotifications);

router.post('/create', restrictTo('admin'), notificationController.createNotification);

router.get('/unread-count', notificationController.getUnreadCount);

router.patch('/read-all', notificationController.markAllAsRead);

router
  .route('/:id')
  .delete(notificationController.deleteNotification);

router.patch('/:id/read', notificationController.markAsRead);

module.exports = router;
