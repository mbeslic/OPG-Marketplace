const Notification = require('../models/Notification');

// @desc    Get all notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      unreadOnly = 'false',
      type,
    } = req.query;

    const query = { recipient: req.user.id };

    // Filter by read status
    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    // Filter by type
    if (type) {
      query.type = type;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('data.orderId', 'totalPrice orderStatus')
      .populate('data.productId', 'name')
      .populate('data.farmId', 'name');

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.getUnreadCount(req.user.id);

    res.status(200).json({
      success: true,
      count: notifications.length,
      total,
      unreadCount,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      notifications,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
exports.getNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('data.orderId')
      .populate('data.productId')
      .populate('data.farmId');

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check authorization
    if (notification.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error('Error fetching notification:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check authorization
    if (notification.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await notification.markAsRead();

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error('Error marking notification as read:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark multiple notifications as read
// @route   PUT /api/notifications/read-many
// @access  Private
exports.markManyAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({ message: 'Please provide an array of notification IDs' });
    }

    const result = await Notification.markManyAsRead(notificationIds, req.user.id);

    res.status(200).json({
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Error marking notifications as read:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check authorization
    if (notification.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await notification.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error) {
    console.error('Error deleting notification:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete all read notifications
// @route   DELETE /api/notifications/read
// @access  Private
exports.deleteAllRead = async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      recipient: req.user.id,
      isRead: true,
    });

    res.status(200).json({
      success: true,
      deletedCount: result.deletedCount,
      message: 'All read notifications deleted',
    });
  } catch (error) {
    console.error('Error deleting read notifications:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread/count
// @access  Private
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.getUnreadCount(req.user.id);

    res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    console.error('Error getting unread count:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get notification statistics (Admin)
// @route   GET /api/notifications/stats
// @access  Private (Admin)
exports.getNotificationStats = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const stats = await Notification.aggregate([
      { $match: { createdAt: { $gte: daysAgo } } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          unreadCount: {
            $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          type: '$_id',
          count: 1,
          unreadCount: 1,
          readRate: {
            $round: [
              {
                $multiply: [
                  { $divide: [{ $subtract: ['$count', '$unreadCount'] }, '$count'] },
                  100,
                ],
              },
              2,
            ],
          },
          _id: 0,
        },
      },
      { $sort: { count: -1 } },
    ]);

    const totalNotifications = await Notification.countDocuments({
      createdAt: { $gte: daysAgo },
    });

    res.status(200).json({
      success: true,
      totalNotifications,
      stats,
    });
  } catch (error) {
    console.error('Error getting notification stats:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
