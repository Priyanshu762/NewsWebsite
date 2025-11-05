const express = require('express');
const {
  getAllNews,
  getNewsBySlug,
  createNews,
  updateNews,
  deleteNews,
  addComment,
  likeNews,
  getFeaturedNews,
  getPersonalizedFeed,
} = require('../controllers/newsController');
const { protect, restrictTo, optionalAuth } = require('../middlewares/auth');
const { createLimiter } = require('../middlewares/rateLimiter');
const { validate, newsCreateSchema, newsUpdateSchema } = require('../utils/validators');

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getAllNews);
router.get('/featured', getFeaturedNews);
router.get('/personalized', protect, getPersonalizedFeed);
router.get('/:slug', optionalAuth, getNewsBySlug);

// Protected routes
router.post('/:id/comments', protect, addComment);
router.post('/:id/like', protect, likeNews);

// Admin routes
router.post(
  '/',
  protect,
  restrictTo('admin'),
  createLimiter,
  validate(newsCreateSchema),
  createNews
);
router.put(
  '/:id',
  protect,
  restrictTo('admin'),
  validate(newsUpdateSchema),
  updateNews
);
router.delete('/:id', protect, restrictTo('admin'), deleteNews);

module.exports = router;
