const express = require('express');
const {
  getAllTimelines,
  getTimelineByTopicId,
  createTimeline,
  updateTimeline,
  deleteTimeline,
  addEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/timelineController');
const { protect, restrictTo } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', getAllTimelines);
router.get('/:topicId', getTimelineByTopicId);

// Admin routes
router.post('/', protect, restrictTo('admin'), createTimeline);
router.put('/:id', protect, restrictTo('admin'), updateTimeline);
router.delete('/:id', protect, restrictTo('admin'), deleteTimeline);

router.post('/:id/events', protect, restrictTo('admin'), addEvent);
router.put('/:id/events/:eventId', protect, restrictTo('admin'), updateEvent);
router.delete('/:id/events/:eventId', protect, restrictTo('admin'), deleteEvent);

module.exports = router;
