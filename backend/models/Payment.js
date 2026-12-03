const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'EUR',
      uppercase: true,
    },
    paymentMethod: {
      type: String,
      enum: ['stripe', 'cash', 'card', 'bank_transfer'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'],
      default: 'pending',
    },
    // Stripe-specific fields
    stripePaymentIntentId: {
      type: String,
      sparse: true, // Allows null values but creates index
    },
    stripeChargeId: {
      type: String,
      sparse: true,
    },
    stripeRefundId: {
      type: String,
      sparse: true,
    },
    // Payment details
    paymentDetails: {
      last4: String, // Last 4 digits of card
      brand: String, // Card brand (Visa, Mastercard, etc.)
      country: String,
      receiptUrl: String,
    },
    // Error handling
    errorMessage: {
      type: String,
    },
    errorCode: {
      type: String,
    },
    // Refund information
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundReason: {
      type: String,
    },
    refundedAt: {
      type: Date,
    },
    // Metadata
    metadata: {
      type: Map,
      of: String,
    },
    // Transaction dates
    processedAt: {
      type: Date,
    },
    succeededAt: {
      type: Date,
    },
    failedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });

// Method to mark payment as succeeded
paymentSchema.methods.markAsSucceeded = function (chargeId, paymentDetails) {
  this.status = 'succeeded';
  this.stripeChargeId = chargeId;
  this.succeededAt = new Date();
  if (paymentDetails) {
    this.paymentDetails = paymentDetails;
  }
  return this.save();
};

// Method to mark payment as failed
paymentSchema.methods.markAsFailed = function (errorMessage, errorCode) {
  this.status = 'failed';
  this.errorMessage = errorMessage;
  this.errorCode = errorCode;
  this.failedAt = new Date();
  return this.save();
};

// Method to process refund
paymentSchema.methods.processRefund = function (refundId, refundAmount, reason) {
  this.status = 'refunded';
  this.stripeRefundId = refundId;
  this.refundAmount = refundAmount;
  this.refundReason = reason;
  this.refundedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Payment', paymentSchema);
