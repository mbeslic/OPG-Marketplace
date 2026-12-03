const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    images: [
      {
        type: String, // URLs to review images
      },
    ],
    helpful: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    helpfulCount: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false, // True if user actually purchased the product
    },
    // Farmer response to review
    response: {
      text: {
        type: String,
        maxlength: 500,
      },
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      respondedAt: {
        type: Date,
      },
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved', // Auto-approve by default
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
reviewSchema.index({ product: 1, createdAt: -1 });
reviewSchema.index({ user: 1, product: 1 }, { unique: true }); // One review per user per product
reviewSchema.index({ rating: 1 });
reviewSchema.index({ status: 1 });

// Instance methods
// Mark review as helpful
reviewSchema.methods.markHelpful = async function (userId) {
  if (!this.helpful.includes(userId)) {
    this.helpful.push(userId);
    this.helpfulCount += 1;
    await this.save();
    return true;
  }
  return false;
};

// Unmark review as helpful
reviewSchema.methods.unmarkHelpful = async function (userId) {
  const index = this.helpful.indexOf(userId);
  if (index > -1) {
    this.helpful.splice(index, 1);
    this.helpfulCount -= 1;
    await this.save();
    return true;
  }
  return false;
};

// Add farmer response
reviewSchema.methods.addResponse = async function (text, responderId) {
  this.response = {
    text,
    respondedBy: responderId,
    respondedAt: new Date(),
  };
  await this.save();
  return this;
};

// Static methods
// Calculate average rating for a product with distribution
reviewSchema.statics.calcAverageRating = async function (productId) {
  const stats = await this.aggregate([
    {
      $match: { product: productId, status: 'approved' },
    },
    {
      $group: {
        _id: '$product',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
        ratingDistribution: { $push: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    stats[0].ratingDistribution.forEach((rating) => {
      distribution[rating]++;
    });

    await mongoose.model('Product').findByIdAndUpdate(productId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
      ratingDistribution: distribution,
    });
  } else {
    await mongoose.model('Product').findByIdAndUpdate(productId, {
      averageRating: 0,
      reviewCount: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  }
};

// Get product reviews with pagination and filters
reviewSchema.statics.getProductReviews = async function (productId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc',
    rating = null,
    verified = null,
  } = options;

  const query = { product: productId, status: 'approved' };

  if (rating) {
    query.rating = Number(rating);
  }

  if (verified !== null) {
    query.verified = verified === 'true';
  }

  const skip = (page - 1) * limit;
  const sortOrder = order === 'desc' ? -1 : 1;

  const reviews = await this.find(query)
    .populate('user', 'name')
    .populate('response.respondedBy', 'name')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(Number(limit));

  const total = await this.countDocuments(query);

  return {
    reviews,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
  };
};

// Pre-save middleware to verify purchase
reviewSchema.pre('save', async function (next) {
  if (this.isNew) {
    const Order = mongoose.model('Order');
    const order = await Order.findOne({
      _id: this.order,
      user: this.user,
      'items.product': this.product,
      orderStatus: { $in: ['delivered', 'ready', 'confirmed', 'preparing'] },
    });

    if (order) {
      this.verified = true;
    }
  }
  next();
});

// Update product rating after save
reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.product);
});

// Update product rating after delete
reviewSchema.post('deleteOne', { document: true, query: false }, function () {
  this.constructor.calcAverageRating(this.product);
});

module.exports = mongoose.model('Review', reviewSchema);
