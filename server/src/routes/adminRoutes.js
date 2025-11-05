const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middlewares/auth');
const {
  getDashboardStats,
  getAllArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAnalyticsOverview,
  clearCache,
  exportData,
  toggleFeatured,
  getFeaturedArticles,
  getAllTimelines,
  createTimeline,
  updateTimeline,
  deleteTimeline,
} = require('../controllers/adminController');

// All routes are protected and admin-only
router.use(protect);
router.use(restrictTo('admin'));

// Dashboard stats
router.get('/stats', getDashboardStats);

// Article management
router.route('/articles')
  .get(getAllArticles)
  .post(createArticle);

router.get('/articles/featured', getFeaturedArticles);

router.route('/articles/:id')
  .put(updateArticle)
  .delete(deleteArticle);

router.patch('/articles/:id/featured', toggleFeatured);

// User management
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

// Timeline management
router.route('/timelines')
  .get(getAllTimelines)
  .post(createTimeline);

router.route('/timelines/:id')
  .put(updateTimeline)
  .delete(deleteTimeline);

// Analytics
router.get('/analytics/overview', getAnalyticsOverview);

// System actions
router.post('/cache/clear', clearCache);
router.get('/export/:type', exportData);

module.exports = router;
