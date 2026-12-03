const express = require('express');
const router = express.Router();
const {
  getPopularSearches,
  getSearchPerformance,
  getSearchTrends,
  getZeroResultSearches,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All analytics routes are admin-only
router.use(protect);
router.use(authorize('admin'));

// Analytics routes
router.get('/popular-searches', getPopularSearches);
router.get('/search-performance', getSearchPerformance);
router.get('/search-trends', getSearchTrends);
router.get('/zero-result-searches', getZeroResultSearches);

module.exports = router;
