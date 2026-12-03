const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const EmailService = require('../services/emailService');
const {
  convertToCents,
  validatePaymentAmount,
  generatePaymentMetadata,
  extractPaymentDetails,
  formatPaymentError,
} = require('../utils/paymentUtils');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Validation
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    // Get order
    const order = await Order.findById(orderId).populate('user');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify order belongs to user
    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Validate payment amount
    const amountValidation = validatePaymentAmount(order.totalPrice);
    if (!amountValidation.valid) {
      return res.status(400).json({
        success: false,
        message: amountValidation.message,
      });
    }

    // Check if order already has a payment
    const existingPayment = await Payment.findOne({
      order: orderId,
      status: { $in: ['succeeded', 'processing'] },
    });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: 'Payment already exists for this order',
        paymentId: existingPayment._id,
      });
    }

    // Calculate amount in cents (Stripe requires smallest currency unit)
    const amount = convertToCents(order.totalPrice);

    // Generate metadata
    const metadata = generatePaymentMetadata(order, req.user);

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'eur',
      metadata,
      description: `Order #${order._id.toString().slice(-8).toUpperCase()}`,
      automatic_payment_methods: {
        enabled: true,
      },
      receipt_email: req.user.email,
    });

    // Create payment record
    const payment = await Payment.create({
      order: orderId,
      user: req.user._id,
      amount: order.totalPrice,
      currency: 'EUR',
      paymentMethod: 'stripe',
      status: 'pending',
      stripePaymentIntentId: paymentIntent.id,
      metadata: Object.fromEntries(Object.entries(metadata)),
    });

    res.status(201).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message,
    });
  }
};

// @desc    Confirm payment
// @route   POST /api/payments/confirm
// @access  Private
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment Intent ID is required',
      });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    // Find payment record
    const payment = await Payment.findOne({
      stripePaymentIntentId: paymentIntentId,
    }).populate('order');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Verify payment belongs to user
    if (payment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Update payment status based on Stripe payment intent status
    if (paymentIntent.status === 'succeeded') {
      const charge = paymentIntent.charges.data[0];
      const paymentDetails = extractPaymentDetails(charge);

      await payment.markAsSucceeded(charge.id, paymentDetails);

      // Update order payment status
      const updatedOrder = await Order.findByIdAndUpdate(
        payment.order._id,
        {
          paymentStatus: 'paid',
          orderStatus: 'confirmed',
        },
        { new: true }
      ).populate('user', 'name email');

      // Send payment confirmation email
      await EmailService.sendPaymentConfirmation(payment, updatedOrder, updatedOrder.user).catch(err =>
        console.error('Error sending payment confirmation email:', err)
      );

      res.json({
        success: true,
        message: 'Payment confirmed successfully',
        payment: {
          id: payment._id,
          status: payment.status,
          amount: payment.amount,
          receiptUrl: paymentDetails?.receiptUrl,
        },
      });
    } else if (paymentIntent.status === 'requires_action') {
      res.json({
        success: false,
        message: 'Payment requires additional action',
        status: paymentIntent.status,
        requiresAction: true,
        nextAction: paymentIntent.next_action,
      });
    } else if (paymentIntent.status === 'processing') {
      payment.status = 'processing';
      payment.processedAt = new Date();
      await payment.save();

      res.json({
        success: false,
        message: 'Payment is being processed',
        status: 'processing',
        processing: true,
      });
    } else {
      // Payment failed or was cancelled
      const errorMessage = paymentIntent.last_payment_error
        ? formatPaymentError(paymentIntent.last_payment_error)
        : 'Payment not successful';

      if (payment.status !== 'failed') {
        await payment.markAsFailed(
          errorMessage,
          paymentIntent.last_payment_error?.code || 'unknown'
        );
      }

      res.status(400).json({
        success: false,
        message: errorMessage,
        status: paymentIntent.status,
      });
    }
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message,
    });
  }
};

// @desc    Get payment by order ID
// @route   GET /api/payments/order/:orderId
// @access  Private
exports.getPaymentByOrder = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      order: req.params.orderId,
    }).populate('order');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Verify access
    if (payment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, payment });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment',
      error: error.message,
    });
  }
};

// @desc    Process refund
// @route   POST /api/payments/:id/refund
// @access  Private (Admin/Farmer)
exports.processRefund = async (req, res) => {
  try {
    const { reason, amount } = req.body;

    const payment = await Payment.findById(req.params.id).populate('order');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Only succeeded payments can be refunded
    if (payment.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Only successful payments can be refunded',
      });
    }

    // Check if payment method is Stripe
    if (payment.paymentMethod !== 'stripe') {
      return res.status(400).json({
        success: false,
        message: 'Only Stripe payments can be refunded automatically',
      });
    }

    // Calculate refund amount (default to full amount)
    const refundAmount = amount || payment.amount;

    // Create refund in Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripePaymentIntentId,
      amount: Math.round(refundAmount * 100), // Convert to cents
      reason: reason === 'duplicate' ? 'duplicate' : 'requested_by_customer',
      metadata: {
        orderId: payment.order._id.toString(),
        refundReason: reason,
      },
    });

    // Update payment record
    await payment.processRefund(refund.id, refundAmount, reason);

    // Update order status
    await Order.findByIdAndUpdate(payment.order._id, {
      paymentStatus: 'refunded',
      orderStatus: 'cancelled',
      cancelReason: reason,
    });

    res.json({
      success: true,
      message: 'Refund processed successfully',
      payment,
      refund,
    });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund',
      error: error.message,
    });
  }
};

// @desc    Stripe webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Stripe only)
exports.stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        const payment = await Payment.findOne({
          stripePaymentIntentId: paymentIntent.id,
        });

        if (payment) {
          const charge = paymentIntent.charges.data[0];
          const paymentDetails = {
            last4: charge.payment_method_details?.card?.last4,
            brand: charge.payment_method_details?.card?.brand,
            country: charge.payment_method_details?.card?.country,
            receiptUrl: charge.receipt_url,
          };

          await payment.markAsSucceeded(charge.id, paymentDetails);
          await Order.findByIdAndUpdate(payment.order, {
            paymentStatus: 'paid',
            orderStatus: 'confirmed',
          });
        }
        break;

      case 'payment_intent.payment_failed':
        const failedIntent = event.data.object;
        const failedPayment = await Payment.findOne({
          stripePaymentIntentId: failedIntent.id,
        });

        if (failedPayment) {
          await failedPayment.markAsFailed(
            failedIntent.last_payment_error?.message || 'Payment failed',
            failedIntent.last_payment_error?.code || 'unknown'
          );
        }
        break;

      case 'charge.refunded':
        const refundedCharge = event.data.object;
        const refundedPayment = await Payment.findOne({
          stripeChargeId: refundedCharge.id,
        });

        if (refundedPayment) {
          const refund = refundedCharge.refunds.data[0];
          await refundedPayment.processRefund(
            refund.id,
            refund.amount / 100,
            refund.reason || 'Refunded'
          );
          await Order.findByIdAndUpdate(refundedPayment.order, {
            paymentStatus: 'refunded',
            orderStatus: 'cancelled',
          });
        }
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook event:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

// @desc    Get user's payment history
// @route   GET /api/payments/my-payments
// @access  Private
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('order')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message,
    });
  }
};
