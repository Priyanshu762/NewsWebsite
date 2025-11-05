const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');
const { protect, restrictTo } = require('../middlewares/auth');

// All routes require authentication and admin role
router.use(protect, restrictTo('admin'));

router.get('/', logController.getAllLogs);
router.get('/stats', logController.getLogStats);
router.get('/:id', logController.getLogById);
router.post('/', logController.createLog);
router.delete('/cleanup', logController.cleanupLogs);

module.exports = router;
