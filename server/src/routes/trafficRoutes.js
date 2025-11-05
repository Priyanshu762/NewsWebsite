const express = require('express');
const router = express.Router();
const trafficController = require('../controllers/trafficController');
const { protect, restrictTo } = require('../middlewares/auth');

// Public routes
router.post('/pageview', trafficController.recordPageView);

// Protected routes (Admin only)
router.use(protect, restrictTo('admin'));

router.get('/traffic', trafficController.getTrafficAnalytics);
router.get('/articles', trafficController.getArticlePerformance);
router.get('/export', trafficController.exportAnalytics);

module.exports = router;
