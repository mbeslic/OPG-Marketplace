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

// Public routes
router.get('/', getAllFarms);
router.get('/:id', getFarmById);
router.get('/:id/stats', getFarmStats);
router.get('/owner/:userId', getFarmsByOwner);

// Protected routes (Farmer only)
router.post('/', protect, authorize('farmer', 'admin'), createFarm);
router.get('/my/farms', protect, authorize('farmer', 'admin'), getMyFarms);

// Protected routes (Owner or Admin)
router.put('/:id', protect, updateFarm);
router.delete('/:id', protect, deleteFarm);

// Admin only routes
router.get('/admin/all', protect, authorize('admin'), getAllFarmsAdmin);
router.put('/:id/toggle-active', protect, authorize('admin'), toggleFarmActive);

module.exports = router;