/**
 * Payment utility functions
 */

// Convert EUR to cents for Stripe
exports.convertToCents = (amount) => {
  return Math.round(amount * 100);
};

// Convert cents to EUR
exports.convertFromCents = (cents) => {
  return cents / 100;
};

// Validate payment amount
exports.validatePaymentAmount = (amount) => {
  // Minimum amount: 0.50 EUR (50 cents)
  const minAmount = 0.5;
  // Maximum amount: 999,999.99 EUR (reasonable limit)
  const maxAmount = 999999.99;

  if (amount < minAmount) {
    return {
      valid: false,
      message: `Amount must be at least €${minAmount.toFixed(2)}`,
    };
  }

  if (amount > maxAmount) {
    return {
      valid: false,
      message: `Amount cannot exceed €${maxAmount.toFixed(2)}`,
    };
  }

  return { valid: true };
};

// Format payment status for display
exports.formatPaymentStatus = (status) => {
  const statusMap = {
    pending: 'Pending',
    processing: 'Processing',
    succeeded: 'Succeeded',
    failed: 'Failed',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
  };

  return statusMap[status] || status;
};

// Map Stripe payment intent status to our payment status
exports.mapStripeStatus = (stripeStatus) => {
  const statusMap = {
    requires_payment_method: 'pending',
    requires_confirmation: 'pending',
    requires_action: 'processing',
    processing: 'processing',
    requires_capture: 'processing',
    succeeded: 'succeeded',
    canceled: 'cancelled',
  };

  return statusMap[stripeStatus] || 'pending';
};

// Calculate refund amount with validation
exports.calculateRefundAmount = (originalAmount, requestedAmount) => {
  if (!requestedAmount) {
    return originalAmount; // Full refund
  }

  if (requestedAmount > originalAmount) {
    throw new Error('Refund amount cannot exceed original payment amount');
  }

  if (requestedAmount <= 0) {
    throw new Error('Refund amount must be greater than 0');
  }

  return requestedAmount;
};

// Generate payment metadata
exports.generatePaymentMetadata = (order, user) => {
  return {
    orderId: order._id.toString(),
    userId: user._id.toString(),
    orderNumber: order._id.toString().slice(-8).toUpperCase(),
    customerEmail: user.email,
    itemCount: order.items.length.toString(),
  };
};

// Validate webhook signature
exports.validateWebhookSignature = (stripe, payload, signature, secret) => {
  try {
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    return { valid: true, event };
  } catch (err) {
    return { valid: false, error: err.message };
  }
};

// Extract payment details from Stripe charge
exports.extractPaymentDetails = (charge) => {
  if (!charge || !charge.payment_method_details) {
    return null;
  }

  const card = charge.payment_method_details.card;

  return {
    last4: card?.last4 || null,
    brand: card?.brand || null,
    country: card?.country || null,
    receiptUrl: charge.receipt_url || null,
    fingerprint: card?.fingerprint || null,
    funding: card?.funding || null,
  };
};

// Check if payment can be refunded
exports.canRefund = (payment) => {
  if (payment.status !== 'succeeded') {
    return {
      canRefund: false,
      reason: 'Only successful payments can be refunded',
    };
  }

  if (payment.paymentMethod !== 'stripe') {
    return {
      canRefund: false,
      reason: 'Only Stripe payments support automatic refunds',
    };
  }

  if (payment.refundAmount >= payment.amount) {
    return {
      canRefund: false,
      reason: 'Payment has already been fully refunded',
    };
  }

  return { canRefund: true };
};

// Calculate remaining refundable amount
exports.getRemainingRefundableAmount = (payment) => {
  return payment.amount - payment.refundAmount;
};

// Format error message for user
exports.formatPaymentError = (error) => {
  const errorMessages = {
    card_declined: 'Your card was declined. Please try a different payment method.',
    insufficient_funds: 'Insufficient funds. Please try a different payment method.',
    invalid_expiry_year: 'Invalid expiration year.',
    invalid_cvc: 'Invalid security code.',
    expired_card: 'Your card has expired.',
    incorrect_cvc: 'Incorrect security code.',
    processing_error: 'An error occurred processing your card. Please try again.',
    authentication_required: 'Authentication required. Please complete 3D Secure verification.',
  };

  if (error.code && errorMessages[error.code]) {
    return errorMessages[error.code];
  }

  if (error.decline_code && errorMessages[error.decline_code]) {
    return errorMessages[error.decline_code];
  }

  return error.message || 'Payment failed. Please try again.';
};

// Test card numbers for development
exports.testCards = {
  success: '4242424242424242',
  decline: '4000000000000002',
  insufficientFunds: '4000000000009995',
  expired: '4000000000000069',
  processing: '4000000000000259',
  requiresAuth: '4000002500003155',
};
