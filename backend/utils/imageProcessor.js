const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

/**
 * Process and optimize an uploaded image
 * @param {String} filePath - Path to the uploaded file
 * @param {Object} options - Processing options
 * @returns {String} - Path to the processed image
 */
exports.processImage = async (filePath, options = {}) => {
  try {
    const {
      width = 800,
      height = 600,
      quality = 80,
      fit = 'inside',
      format = 'jpeg',
    } = options;

    // Generate output filename
    const parsedPath = path.parse(filePath);
    const outputPath = path.join(
      parsedPath.dir,
      `${parsedPath.name}-optimized${parsedPath.ext}`
    );

    // Process image with Sharp
    await sharp(filePath)
      .resize(width, height, { fit })
      .jpeg({ quality })
      .toFile(outputPath);

    // Delete original file with retry logic for Windows file locks
    await deleteFileWithRetry(filePath);

    return outputPath;
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error('Failed to process image');
  }
};

/**
 * Delete file with retry logic (handles Windows file locks)
 * @param {String} filePath - Path to file
 * @param {Number} maxRetries - Maximum retry attempts
 */
async function deleteFileWithRetry(filePath, maxRetries = 5) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await fs.unlink(filePath);
      return; // Successfully deleted
    } catch (error) {
      if (error.code === 'EPERM' && i < maxRetries - 1) {
        // File is locked, wait and retry
        await new Promise(resolve => setTimeout(resolve, 100 * (i + 1)));
      } else if (error.code === 'ENOENT') {
        // File doesn't exist, that's fine
        return;
      } else if (i === maxRetries - 1) {
        // Last attempt failed, log but don't throw
        console.warn(`Could not delete original file ${filePath}:`, error.message);
        return;
      }
    }
  }
}

/**
 * Process multiple images
 * @param {Array} files - Array of file objects
 * @param {Object} options - Processing options
 * @returns {Array} - Array of processed image paths
 */
exports.processMultipleImages = async (files, options = {}) => {
  try {
    const processedImages = await Promise.all(
      files.map(file => this.processImage(file.path, options))
    );
    return processedImages;
  } catch (error) {
    console.error('Error processing multiple images:', error);
    throw new Error('Failed to process images');
  }
};

/**
 * Create thumbnail from image
 * @param {String} filePath - Path to the image
 * @param {Number} size - Thumbnail size (default 200)
 * @returns {String} - Path to the thumbnail
 */
exports.createThumbnail = async (filePath, size = 200) => {
  try {
    const parsedPath = path.parse(filePath);
    const thumbnailPath = path.join(
      parsedPath.dir,
      `${parsedPath.name}-thumb${parsedPath.ext}`
    );

    await sharp(filePath)
      .resize(size, size, { fit: 'cover' })
      .jpeg({ quality: 70 })
      .toFile(thumbnailPath);

    return thumbnailPath;
  } catch (error) {
    console.error('Error creating thumbnail:', error);
    throw new Error('Failed to create thumbnail');
  }
};

/**
 * Delete image file
 * @param {String} filePath - Path to the image
 */
exports.deleteImage = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.error('Error deleting image:', error);
    // Don't throw error, just log it
  }
};

/**
 * Delete multiple image files
 * @param {Array} filePaths - Array of file paths
 */
exports.deleteMultipleImages = async (filePaths) => {
  try {
    await Promise.all(filePaths.map(filePath => this.deleteImage(filePath)));
  } catch (error) {
    console.error('Error deleting multiple images:', error);
  }
};

/**
 * Get image URL from file path
 * @param {String} filePath - File path
 * @returns {String} - URL path
 */
exports.getImageUrl = (filePath) => {
  if (!filePath) return null;

  // Convert Windows backslashes to forward slashes
  const normalized = filePath.replace(/\\/g, '/');

  // Remove 'uploads/' prefix if it exists
  const url = normalized.startsWith('uploads/')
    ? `/${normalized}`
    : `/uploads/${normalized}`;

  return url;
};

/**
 * Validate image file
 * @param {Object} file - Uploaded file object
 * @returns {Boolean} - Validation result
 */
exports.validateImage = (file) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed');
  }

  if (file.size > maxSize) {
    throw new Error('File size too large. Maximum size is 5MB');
  }

  return true;
};
