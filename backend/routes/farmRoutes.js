const express = require('express');
const router = express.Router();
const {
  getAllFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm,
  getFarmsByOwner,
  getMyFarms,
  getFarmStats,
  toggleFarmActive,
  getAllFarmsAdmin,
} = require('../controllers/farmController');
const { protect, authorize } = require('../middleware/auth');
const { cacheMiddleware, clearCacheMiddleware } = require('../middleware/cache');

// Public routes with caching
router.get('/', cacheMiddleware(300), getAllFarms); // Cache for 5 minutes
router.get('/:id', cacheMiddleware(300), getFarmById); // Cache for 5 minutes
router.get('/:id/stats', cacheMiddleware(300), getFarmStats); // Cache for 5 minutes
router.get('/owner/:userId', cacheMiddleware(300), getFarmsByOwner); // Cache for 5 minutes

// Protected routes (Farmer only)
router.post('/', protect, authorize('farmer', 'admin'), clearCacheMiddleware(/\/api\/farms/), createFarm);
router.get('/my/farms', protect, authorize('farmer', 'admin'), getMyFarms);

// Protected routes (Owner or Admin)
router.put('/:id', protect, clearCacheMiddleware(/\/api\/farms/), updateFarm);
router.delete('/:id', protect, clearCacheMiddleware(/\/api\/farms/), deleteFarm);

// Admin only routes
router.get('/admin/all', protect, authorize('admin'), getAllFarmsAdmin);
router.put('/:id/toggle-active', protect, authorize('admin'), clearCacheMiddleware(/\/api\/farms/), toggleFarmActive);

module.exports = router;