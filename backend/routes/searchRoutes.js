const express = require('express');
const router = express.Router();
const {
  searchProducts,
  searchFarms,
  globalSearch,
  getSearchSuggestions,
  getFilterOptions,
} = require('../controllers/searchController');
const { markSearchStart, trackSearch } = require('../middleware/searchAnalytics');

// Search routes with analytics tracking
router.get('/products', markSearchStart, trackSearch('product'), searchProducts);
router.get('/farms', markSearchStart, trackSearch('farm'), searchFarms);
router.get('/global', markSearchStart, trackSearch('global'), globalSearch);
router.get('/suggestions', getSearchSuggestions);
router.get('/filters', getFilterOptions);

module.exports = router;
