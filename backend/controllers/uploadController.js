const Product = require('../models/Product');
const Farm = require('../models/Farm');
const User = require('../models/User');
const { processImage, processMultipleImages, getImageUrl, deleteImage, deleteMultipleImages } = require('../utils/imageProcessor');

// @desc    Upload product images
// @route   POST /api/upload/product/:id
// @access  Private (Farmer/Admin)
exports.uploadProductImages = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('farm');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check authorization
    if (product.farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to upload images for this product' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one image' });
    }

    // Process images
    const processedImages = await processMultipleImages(req.files, {
      width: 800,
      height: 600,
      quality: 85,
    });

    // Convert file paths to URLs
    const imageUrls = processedImages.map(filePath => getImageUrl(filePath));

    // Add new images to product
    product.images = [...product.images, ...imageUrls];
    await product.save();

    res.status(200).json({
      success: true,
      images: imageUrls,
      product,
    });
  } catch (error) {
    console.error('Error uploading product images:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete product image
// @route   DELETE /api/upload/product/:id/image
// @access  Private (Farmer/Admin)
exports.deleteProductImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    const product = await Product.findById(req.params.id).populate('farm');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check authorization
    if (product.farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Remove image from product
    product.images = product.images.filter(img => img !== imageUrl);
    await product.save();

    // Delete physical file
    const filePath = imageUrl.replace('/uploads/', 'uploads/');
    await deleteImage(filePath);

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error deleting product image:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload farm images
// @route   POST /api/upload/farm/:id
// @access  Private (Farmer/Admin)
exports.uploadFarmImages = async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Check authorization
    if (farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to upload images for this farm' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one image' });
    }

    // Process images
    const processedImages = await processMultipleImages(req.files, {
      width: 1200,
      height: 800,
      quality: 90,
    });

    // Convert file paths to URLs
    const imageUrls = processedImages.map(filePath => getImageUrl(filePath));

    // Add new images to farm
    farm.images = [...farm.images, ...imageUrls];
    await farm.save();

    res.status(200).json({
      success: true,
      images: imageUrls,
      farm,
    });
  } catch (error) {
    console.error('Error uploading farm images:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete farm image
// @route   DELETE /api/upload/farm/:id/image
// @access  Private (Farmer/Admin)
exports.deleteFarmImage = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Check authorization
    if (farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Remove image from farm
    farm.images = farm.images.filter(img => img !== imageUrl);
    await farm.save();

    // Delete physical file
    const filePath = imageUrl.replace('/uploads/', 'uploads/');
    await deleteImage(filePath);

    res.status(200).json({
      success: true,
      farm,
    });
  } catch (error) {
    console.error('Error deleting farm image:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload user profile image
// @route   POST /api/upload/profile
// @access  Private
exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image' });
    }

    // Process image
    const processedImage = await processImage(req.file.path, {
      width: 400,
      height: 400,
      quality: 85,
      fit: 'cover',
    });

    // Convert file path to URL
    const imageUrl = getImageUrl(processedImage);

    // Update user profile
    const user = await User.findById(req.user.id);

    // Delete old profile image if exists
    if (user.profileImage) {
      const oldFilePath = user.profileImage.replace('/uploads/', 'uploads/');
      await deleteImage(oldFilePath);
    }

    user.profileImage = imageUrl;
    await user.save();

    res.status(200).json({
      success: true,
      imageUrl,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error('Error uploading profile image:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user profile image
// @route   DELETE /api/upload/profile
// @access  Private
exports.deleteProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.profileImage) {
      return res.status(400).json({ message: 'No profile image to delete' });
    }

    // Delete physical file
    const filePath = user.profileImage.replace('/uploads/', 'uploads/');
    await deleteImage(filePath);

    // Remove from user
    user.profileImage = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile image deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting profile image:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
