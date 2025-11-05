const express = require('express');
const {
  trackEvent,
  getDashboard,
  getNewsAnalytics,
} = require('../controllers/analyticsController');
const { protect, restrictTo, optionalAuth } = require('../middlewares/auth');

const router = express.Router();

// Track analytics (optional auth for anonymous tracking)
router.post('/track', optionalAuth, trackEvent);

// Admin routes
router.get('/dashboard', protect, restrictTo('admin'), getDashboard);
router.get('/news/:newsId', protect, restrictTo('admin'), getNewsAnalytics);

module.exports = router;
