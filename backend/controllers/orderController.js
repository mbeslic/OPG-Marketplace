const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { notifyOrderStatusChange, notifyFarmerNewOrder } = require('../utils/notificationHelper');
const EmailService = require('../services/emailService');

// @desc    Create new order from cart
// @route   POST /api/orders
// @access  Private (Customer)
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, contactInfo, paymentMethod, notes, deliveryDate } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'name price unit stock farm',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Validate stock availability
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${item.product.name}. Only ${item.product.stock} available.`,
        });
      }
    }

    // Prepare order items
    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      farm: item.product.farm,
      name: item.product.name,
      quantity: item.quantity,
      price: item.priceAtAdd,
      unit: item.product.unit,
    }));

    // Create order
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      contactInfo,
      paymentMethod,
      totalPrice: cart.totalPrice,
      notes,
      deliveryDate,
    });

    // Update product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    // Populate order details
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .populate('items.farm', 'name contact');

    // Send order confirmation email to customer
    await EmailService.sendOrderConfirmation(populatedOrder, req.user).catch(err =>
      console.error('Error sending order confirmation email:', err)
    );

    // Send notifications to farmers about new orders
    const Farm = require('../models/Farm');
    const farmIds = [...new Set(orderItems.map(item => item.farm.toString()))];
    for (const farmId of farmIds) {
      const farm = await Farm.findById(farmId).populate('owner', 'name email');
      if (farm && farm.owner) {
        await notifyFarmerNewOrder(order, farm.owner).catch(err =>
          console.error('Error sending farmer notification:', err)
        );
        await EmailService.notifyFarmerNewOrder(populatedOrder, farm.owner).catch(err =>
          console.error('Error sending farmer email:', err)
        );
      }
    }

    res.status(201).json({
      success: true,
      order: populatedOrder,
    });
  } catch (error) {
    console.error('Error creating order:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all orders for current user
// @route   GET /api/orders
// @access  Private (Customer)
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name')
      .populate('items.farm', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error('Error getting user orders:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images')
      .populate('items.farm', 'name contact location');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is authorized to view this order
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== 'admin' &&
      !order.items.some((item) => item.farm.owner && item.farm.owner.toString() === req.user.id)
    ) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('Error getting order:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get orders for farmer's farm
// @route   GET /api/orders/farm/:farmId
// @access  Private (Farmer/Admin)
exports.getFarmOrders = async (req, res) => {
  try {
    const { farmId } = req.params;

    const orders = await Order.find({ 'items.farm': farmId })
      .populate('user', 'name email phone')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 })
      .lean();

    // Filter items to only show products from this farm
    const filteredOrders = orders.map((order) => {
      const farmItems = order.items.filter(
        (item) => item.farm.toString() === farmId
      );
      return {
        ...order,
        items: farmItems,
      };
    });

    res.status(200).json({
      success: true,
      count: filteredOrders.length,
      orders: filteredOrders,
    });
  } catch (error) {
    console.error('Error getting farm orders:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Farmer/Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    if (!orderStatus) {
      return res.status(400).json({ message: 'Order status is required' });
    }

    const order = await Order.findById(req.params.id).populate('items.farm', 'owner');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization (admin or farm owner)
    if (req.user.role !== 'admin') {
      const isFarmOwner = order.items.some(
        (item) => item.farm && item.farm.owner && item.farm.owner.toString() === req.user.id
      );
      if (!isFarmOwner) {
        return res.status(403).json({ message: 'Not authorized to update this order' });
      }
    }

    const oldStatus = order.orderStatus;
    order.orderStatus = orderStatus;
    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .populate('items.farm', 'name');

    // Send notification to customer about status change
    if (oldStatus !== orderStatus) {
      await notifyOrderStatusChange(order, orderStatus).catch(err =>
        console.error('Error sending order status notification:', err)
      );
      // Send status update email
      await EmailService.sendOrderStatusUpdate(updatedOrder, updatedOrder.user, oldStatus, orderStatus).catch(err =>
        console.error('Error sending status update email:', err)
      );
    }

    res.status(200).json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Error updating order status:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private (Customer/Admin)
exports.cancelOrder = async (req, res) => {
  try {
    const { cancelReason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    // Can only cancel pending or confirmed orders
    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: 'Cannot cancel order in current status',
      });
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    order.orderStatus = 'cancelled';
    order.cancelReason = cancelReason || 'Cancelled by customer';
    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .populate('items.farm', 'name');

    // Send cancellation notification
    await notifyOrderStatusChange(order, 'cancelled').catch(err =>
      console.error('Error sending cancellation notification:', err)
    );

    res.status(200).json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Error cancelling order:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .populate('items.farm', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error('Error getting all orders:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
