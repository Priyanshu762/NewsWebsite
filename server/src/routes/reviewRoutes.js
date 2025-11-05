const express = require('express');
const router = express.Router();
const {
  getNewsReviews,
  createReview,
  updateReview,
  deleteReview,
  likeReview,
  getUserReviews,
  getReviewStats,
} = require('../controllers/reviewController');
const { protect } = require('../middlewares/auth');

// Public routes
router.get('/news/:newsId', getNewsReviews);
router.get('/user/:userId', getUserReviews);
router.get('/stats/:newsId', getReviewStats);

// Protected routes
router.post('/', protect, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);
router.post('/:id/like', protect, likeReview);

module.exports = router;
