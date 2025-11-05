const express = require('express');
const {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  getSubscriptionFeed,
} = require('../controllers/subscriptionController');
const { protect } = require('../middlewares/auth');
const { validate, subscriptionSchema } = require('../utils/validators');

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getSubscriptions);
router.post('/', validate(subscriptionSchema), createSubscription);
router.put('/:id', updateSubscription);
router.delete('/:id', deleteSubscription);
router.get('/feed', getSubscriptionFeed);

module.exports = router;
