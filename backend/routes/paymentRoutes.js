const express = require('express');
const router = express.Router();
const {
  createPaymentIntent,
  confirmPayment,
  getPaymentByOrder,
  processRefund,
  stripeWebhook,
  getMyPayments,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

// Webhook route (must be BEFORE express.json() middleware)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected routes
router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);
router.get('/order/:orderId', protect, getPaymentByOrder);
router.get('/my-payments', protect, getMyPayments);

// Admin/Farmer only routes
router.post('/:id/refund', protect, authorize('admin', 'farmer'), processRefund);

module.exports = router;
