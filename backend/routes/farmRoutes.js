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
} = require('../controllers/farmController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllFarms);
router.get('/:id', getFarmById);
router.get('/owner/:userId', getFarmsByOwner);

// Protected routes (Farmer only)
router.post('/', protect, authorize('farmer', 'admin'), createFarm);
router.get('/my/farms', protect, authorize('farmer', 'admin'), getMyFarms);

// Protected routes (Owner or Admin)
router.put('/:id', protect, updateFarm);
router.delete('/:id', protect, deleteFarm);

module.exports = router;