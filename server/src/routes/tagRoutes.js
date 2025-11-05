const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const { protect, restrictTo } = require('../middlewares/auth');

// Public routes
router.get('/', tagController.getAllTags);
router.get('/:slug', tagController.getTagBySlug);

// Protected routes (Admin only)
router.use(protect, restrictTo('admin'));

router.post('/', tagController.createTag);
router.put('/:id', tagController.updateTag);
router.delete('/:id', tagController.deleteTag);
router.post('/:id/increment', tagController.incrementTagUsage);

module.exports = router;
