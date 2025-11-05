const express = require('express');
const {
  getProfile,
  updateProfile,
  addBookmark,
  removeBookmark,
  getBookmarks,
  addToHistory,
  getHistory,
  clearHistory,
} = require('../controllers/userController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

router.get('/bookmarks', getBookmarks);
router.post('/bookmarks/:newsId', addBookmark);
router.delete('/bookmarks/:newsId', removeBookmark);

router.get('/history', getHistory);
router.post('/history/:newsId', addToHistory);
router.delete('/history', clearHistory);

module.exports = router;
