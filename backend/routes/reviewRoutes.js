const express = require('express');
const router = express.Router();
const {
  createReview,
  getProductReviews,
  getReview,
  getUserReviews,
  updateReview,
  deleteReview,
  markHelpful,
  unmarkHelpful,
  addResponse,
  getReviewStats,
  canReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/product/:productId', getProductReviews);
router.get('/product/:productId/stats', getReviewStats);
router.get('/:id', getReview);

// Protected routes - All authenticated users
router.use(protect);

router.get('/user/me', getUserReviews);
router.get('/can-review/:productId', canReview);
router.post('/', authorize('customer', 'admin'), createReview);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);
router.put('/:id/helpful', markHelpful);
router.put('/:id/unhelpful', unmarkHelpful);

// Farmer/Admin only
router.put('/:id/response', authorize('farmer', 'admin'), addResponse);

module.exports = router;
