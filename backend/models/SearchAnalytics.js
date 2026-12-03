const mongoose = require('mongoose');

const searchAnalyticsSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['product', 'farm', 'global'],
      required: true,
    },
    filters: {
      category: String,
      minPrice: Number,
      maxPrice: Number,
      location: String,
      inStock: Boolean,
    },
    resultsCount: {
      type: Number,
      default: 0,
    },
    responseTime: {
      type: Number, // in milliseconds
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

// Indexes for analytics queries
searchAnalyticsSchema.index({ query: 1 });
searchAnalyticsSchema.index({ type: 1 });
searchAnalyticsSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SearchAnalytics', searchAnalyticsSchema);
