const express = require('express');
const router = express.Router();
const {
  getNotifications,
  getNotification,
  markAsRead,
  markManyAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllRead,
  getUnreadCount,
  getNotificationStats,
} = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// User notification routes
router.get('/', getNotifications);
router.get('/unread/count', getUnreadCount);
router.put('/read-many', markManyAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/read', deleteAllRead);

// Single notification routes
router.get('/:id', getNotification);
router.put('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

// Admin routes
router.get('/admin/stats', authorize('admin'), getNotificationStats);

module.exports = router;
