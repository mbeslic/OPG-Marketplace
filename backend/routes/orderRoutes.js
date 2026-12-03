const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrder,
  getFarmOrders,
  updateOrderStatus,
  cancelOrder,
  getAllOrders,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Customer routes
router.post('/', authorize('customer', 'admin'), createOrder);
router.get('/', authorize('customer', 'admin'), getUserOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', authorize('customer', 'admin'), cancelOrder);

// Farmer routes
router.get('/farm/:farmId', authorize('farmer', 'admin'), getFarmOrders);
router.put('/:id/status', authorize('farmer', 'admin'), updateOrderStatus);

// Admin routes
router.get('/admin/all', authorize('admin'), getAllOrders);

module.exports = router;
