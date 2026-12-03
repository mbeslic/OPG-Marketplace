/**
 * Get full image URL from relative path
 * @param {string} relativePath - Relative image path from backend (e.g., /uploads/products/image.jpg)
 * @returns {string} - Full image URL
 */
export const getImageUrl = (relativePath) => {
  if (!relativePath) return null;

  // If it's already a full URL, return as is
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }

  // Get base URL from environment variable
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Ensure path starts with /
  const path = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;

  return `${baseUrl}${path}`;
};

/**
 * Get placeholder image for a category
 * @param {string} category - Product category
 * @returns {string} - Category icon/emoji
 */
export const getCategoryPlaceholder = (category) => {
  const placeholders = {
    vegetables: '🥕',
    fruits: '🍎',
    dairy: '🧀',
    meat: '🥩',
    eggs: '🥚',
    honey: '🍯',
    preserves: '🫙',
    bakery: '🍞',
    beverages: '🥤',
    herbs: '🌿',
    other: '📦',
  };
  return placeholders[category] || '📦';
};
