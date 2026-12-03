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
const { cacheMiddleware, clearCacheMiddleware } = require('../middleware/cache');

// Public routes with caching
router.get('/', cacheMiddleware(300), getAllProducts); // Cache for 5 minutes
router.get('/categories/list', cacheMiddleware(600), getCategories); // Cache for 10 minutes
router.get('/stats/overview', cacheMiddleware(300), getProductStats); // Cache for 5 minutes
router.get('/:id', cacheMiddleware(300), getProductById); // Cache for 5 minutes
router.get('/farm/:farmId', cacheMiddleware(300), getProductsByFarm); // Cache for 5 minutes

// Protected routes (Farmer only)
router.post('/', protect, authorize('farmer', 'admin'), clearCacheMiddleware(/\/api\/products/), createProduct);
router.get('/my/products', protect, authorize('farmer', 'admin'), getMyProducts);

// Protected routes (Farmer/Admin - stock management)
router.get('/alerts/low-stock', protect, authorize('farmer', 'admin'), getLowStockProducts);
router.get('/alerts/out-of-stock', protect, authorize('farmer', 'admin'), getOutOfStockProducts);
router.put('/bulk/update-stock', protect, authorize('farmer', 'admin'), clearCacheMiddleware(/\/api\/products/), bulkUpdateStock);

// Protected routes (Owner or Admin)
router.put('/:id', protect, clearCacheMiddleware(/\/api\/products/), updateProduct);
router.delete('/:id', protect, clearCacheMiddleware(/\/api\/products/), deleteProduct);

// Admin only routes
router.get('/admin/all', protect, authorize('admin'), getAllProductsAdmin);
router.put('/:id/toggle-active', protect, authorize('admin'), clearCacheMiddleware(/\/api\/products/), toggleProductActive);

module.exports = router;