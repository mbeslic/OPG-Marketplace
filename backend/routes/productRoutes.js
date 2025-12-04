const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByFarm,
  getMyProducts,
  getCategories,
  getProductStats,
  getLowStockProducts,
  getOutOfStockProducts,
  bulkUpdateStock,
  toggleProductActive,
  getAllProductsAdmin,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllProducts);
router.get('/categories/list', getCategories);
router.get('/stats/overview', getProductStats);
router.get('/:id', getProductById);
router.get('/farm/:farmId', getProductsByFarm);

// Protected routes (Farmer only)
router.post('/', protect, authorize('farmer', 'admin'), createProduct);
router.get('/my/products', protect, authorize('farmer', 'admin'), getMyProducts);

// Protected routes (Farmer/Admin - stock management)
router.get('/alerts/low-stock', protect, authorize('farmer', 'admin'), getLowStockProducts);
router.get('/alerts/out-of-stock', protect, authorize('farmer', 'admin'), getOutOfStockProducts);
router.put('/bulk/update-stock', protect, authorize('farmer', 'admin'), bulkUpdateStock);

// Protected routes (Owner or Admin)
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

// Admin only routes
router.get('/admin/all', protect, authorize('admin'), getAllProductsAdmin);
router.put('/:id/toggle-active', protect, authorize('admin'), toggleProductActive);

module.exports = router;