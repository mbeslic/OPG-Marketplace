const express = require('express');
const router = express.Router();
const {
  uploadProductImages,
  deleteProductImage,
  uploadFarmImages,
  deleteFarmImage,
  uploadProfileImage,
  deleteProfileImage,
} = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Product image routes
router.post(
  '/product/:id',
  protect,
  authorize('farmer', 'admin'),
  upload.array('productImages', 5),
  uploadProductImages
);

router.delete(
  '/product/:id/image',
  protect,
  authorize('farmer', 'admin'),
  deleteProductImage
);

// Farm image routes
router.post(
  '/farm/:id',
  protect,
  authorize('farmer', 'admin'),
  upload.array('farmImages', 10),
  uploadFarmImages
);

router.delete(
  '/farm/:id/image',
  protect,
  authorize('farmer', 'admin'),
  deleteFarmImage
);

// Profile image routes
router.post(
  '/profile',
  protect,
  upload.single('profileImage'),
  uploadProfileImage
);

router.delete('/profile', protect, deleteProfileImage);

module.exports = router;
