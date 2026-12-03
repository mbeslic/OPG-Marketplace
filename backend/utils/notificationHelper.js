const Notification = require('../models/Notification');

/**
 * Create a notification for a user
 * @param {Object} data - Notification data
 * @returns {Promise<Notification>}
 */
exports.createNotification = async (data) => {
  try {
    const notification = await Notification.create(data);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Create multiple notifications (e.g., for all users or specific group)
 * @param {Array} notifications - Array of notification data objects
 * @returns {Promise<Array>}
 */
exports.createBulkNotifications = async (notifications) => {
  try {
    const created = await Notification.insertMany(notifications);
    return created;
  } catch (error) {
    console.error('Error creating bulk notifications:', error);
    throw error;
  }
};

/**
 * Notify customer about order status change
 */
exports.notifyOrderStatusChange = async (order, newStatus, customMessage = null) => {
  const statusMessages = {
    confirmed: {
      title: 'Order Confirmed',
      message: `Your order #${order._id.toString().slice(-6)} has been confirmed by the farm.`,
      priority: 'medium',
    },
    preparing: {
      title: 'Order Being Prepared',
      message: `Your order #${order._id.toString().slice(-6)} is being prepared.`,
      priority: 'medium',
    },
    ready: {
      title: 'Order Ready for Pickup',
      message: `Your order #${order._id.toString().slice(-6)} is ready! You can pick it up now.`,
      priority: 'high',
    },
    delivered: {
      title: 'Order Delivered',
      message: `Your order #${order._id.toString().slice(-6)} has been delivered. Enjoy!`,
      priority: 'medium',
    },
    cancelled: {
      title: 'Order Cancelled',
      message: `Your order #${order._id.toString().slice(-6)} has been cancelled.`,
      priority: 'high',
    },
  };

  const statusConfig = statusMessages[newStatus];
  if (!statusConfig) return null;

  return await exports.createNotification({
    recipient: order.user,
    type: `order_${newStatus}`,
    title: statusConfig.title,
    message: customMessage || statusConfig.message,
    data: {
      orderId: order._id,
      url: `/orders/${order._id}`,
    },
    priority: statusConfig.priority,
  });
};

/**
 * Notify farmer about new order
 */
exports.notifyFarmerNewOrder = async (order, farmerId) => {
  return await exports.createNotification({
    recipient: farmerId,
    type: 'order_placed',
    title: 'New Order Received',
    message: `You have received a new order #${order._id.toString().slice(-6)} worth €${order.totalPrice.toFixed(2)}.`,
    data: {
      orderId: order._id,
      url: `/farm-orders`,
    },
    priority: 'high',
  });
};

/**
 * Notify about product low stock
 */
exports.notifyLowStock = async (product, farmerId) => {
  return await exports.createNotification({
    recipient: farmerId,
    type: 'product_low_stock',
    title: 'Low Stock Alert',
    message: `Your product "${product.name}" is running low on stock (${product.stock} ${product.unit} remaining).`,
    data: {
      productId: product._id,
      url: `/products/edit/${product._id}`,
    },
    priority: 'medium',
  });
};

/**
 * Notify about product out of stock
 */
exports.notifyOutOfStock = async (product, farmerId) => {
  return await exports.createNotification({
    recipient: farmerId,
    type: 'product_out_of_stock',
    title: 'Out of Stock',
    message: `Your product "${product.name}" is now out of stock.`,
    data: {
      productId: product._id,
      url: `/products/edit/${product._id}`,
    },
    priority: 'high',
  });
};

/**
 * Notify followers about new product from a farm
 * Note: This requires a followers/favorites system which we haven't implemented yet
 * Placeholder for future implementation
 */
exports.notifyNewProduct = async (product, farm, followerIds = []) => {
  if (followerIds.length === 0) return [];

  const notifications = followerIds.map((userId) => ({
    recipient: userId,
    type: 'new_product',
    title: 'New Product Available',
    message: `${farm.name} has added a new product: ${product.name}`,
    data: {
      productId: product._id,
      farmId: farm._id,
      url: `/products/${product._id}`,
    },
    priority: 'low',
  }));

  return await exports.createBulkNotifications(notifications);
};

/**
 * Send a general notification to a user
 */
exports.sendGeneralNotification = async (userId, title, message, url = null) => {
  return await exports.createNotification({
    recipient: userId,
    type: 'general',
    title,
    message,
    data: { url },
    priority: 'low',
  });
};

/**
 * Notify admin about new farm registration (for approval)
 */
exports.notifyAdminNewFarm = async (farm, adminIds) => {
  const notifications = adminIds.map((adminId) => ({
    recipient: adminId,
    type: 'general',
    title: 'New Farm Registration',
    message: `A new farm "${farm.name}" has been registered and requires review.`,
    data: {
      farmId: farm._id,
      url: `/admin/farms`,
    },
    priority: 'medium',
  }));

  return await exports.createBulkNotifications(notifications);
};

/**
 * Clean up old read notifications
 */
exports.cleanupOldNotifications = async (days = 30) => {
  const result = await Notification.cleanupOldNotifications(days);
  console.log(`Cleaned up ${result.deletedCount} old notifications`);
  return result;
};
