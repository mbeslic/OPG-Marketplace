const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  getAllFarms,
  deleteFarm,
  getAllProducts,
  deleteProduct,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected and admin-only
router.use(protect);
router.use(authorize('admin'));

// Dashboard stats
router.get('/stats', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Farm management
router.get('/farms', getAllFarms);
router.delete('/farms/:id', deleteFarm);

// Product management
router.get('/products', getAllProducts);
router.delete('/products/:id', deleteProduct);

module.exports = router;
