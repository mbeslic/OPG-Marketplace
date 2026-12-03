const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private (Customer)
exports.createReview = async (req, res) => {
  try {
    const { product, order, rating, title, comment, images } = req.body;

    // Validate required fields
    if (!product || !order || !rating || !title || !comment) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if order exists and belongs to user
    const orderDoc = await Order.findOne({
      _id: order,
      user: req.user.id,
      'items.product': product,
    });

    if (!orderDoc) {
      return res.status(404).json({
        message: 'Order not found or does not contain this product',
      });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      user: req.user.id,
      product,
    });

    if (existingReview) {
      return res.status(400).json({
        message: 'You have already reviewed this product',
      });
    }

    // Create review
    const review = await Review.create({
      user: req.user.id,
      product,
      order,
      rating,
      title,
      comment,
      images: images || [],
    });

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('product', 'name');

    res.status(201).json({
      success: true,
      review: populatedReview,
    });
  } catch (error) {
    console.error('Error creating review:', error.message);
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'You have already reviewed this product',
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page, limit, sortBy, order, rating, verified } = req.query;

    const result = await Review.getProductReviews(productId, {
      page,
      limit,
      sortBy,
      order,
      rating,
      verified,
    });

    // Get rating statistics
    const stats = await Review.aggregate([
      { $match: { product: productId, status: 'approved' } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const ratingStats = stats.length > 0 ? stats[0] : { averageRating: 0, totalReviews: 0 };

    res.status(200).json({
      success: true,
      ...result,
      stats: ratingStats,
    });
  } catch (error) {
    console.error('Error fetching product reviews:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @access  Public
exports.getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user', 'name')
      .populate('product', 'name images')
      .populate('response.respondedBy', 'name');

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error('Error fetching review:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's reviews
// @route   GET /api/reviews/user/me
// @access  Private
exports.getUserReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ user: req.user.id })
      .populate('product', 'name images')
      .populate('response.respondedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Review.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      reviews,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Review owner)
exports.updateReview = async (req, res) => {
  try {
    const { rating, title, comment, images } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check authorization
    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    // Update fields
    if (rating) review.rating = rating;
    if (title) review.title = title;
    if (comment) review.comment = comment;
    if (images) review.images = images;

    await review.save();

    const updatedReview = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('product', 'name');

    res.status(200).json({
      success: true,
      review: updatedReview,
    });
  } catch (error) {
    console.error('Error updating review:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Review owner or Admin)
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check authorization
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting review:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark review as helpful
// @route   PUT /api/reviews/:id/helpful
// @access  Private
exports.markHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const result = await review.markHelpful(req.user.id);

    if (result) {
      res.status(200).json({
        success: true,
        message: 'Review marked as helpful',
        helpfulCount: review.helpfulCount,
      });
    } else {
      res.status(400).json({
        message: 'You have already marked this review as helpful',
      });
    }
  } catch (error) {
    console.error('Error marking review as helpful:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Unmark review as helpful
// @route   PUT /api/reviews/:id/unhelpful
// @access  Private
exports.unmarkHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const result = await review.unmarkHelpful(req.user.id);

    if (result) {
      res.status(200).json({
        success: true,
        message: 'Review unmarked as helpful',
        helpfulCount: review.helpfulCount,
      });
    } else {
      res.status(400).json({
        message: 'You have not marked this review as helpful',
      });
    }
  } catch (error) {
    console.error('Error unmarking review as helpful:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add farmer response to review
// @route   PUT /api/reviews/:id/response
// @access  Private (Farmer/Admin)
exports.addResponse = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Please provide response text' });
    }

    const review = await Review.findById(req.params.id).populate('product');

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Get product and check if user is the farm owner
    const product = await Product.findById(review.product._id).populate('farm');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check authorization (must be farm owner or admin)
    if (
      product.farm.owner.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Not authorized to respond to this review',
      });
    }

    await review.addResponse(text, req.user.id);

    const updatedReview = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('product', 'name')
      .populate('response.respondedBy', 'name');

    res.status(200).json({
      success: true,
      review: updatedReview,
    });
  } catch (error) {
    console.error('Error adding response:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get review statistics for a product
// @route   GET /api/reviews/product/:productId/stats
// @access  Public
exports.getReviewStats = async (req, res) => {
  try {
    const { productId } = req.params;

    const stats = await Review.aggregate([
      { $match: { product: productId, status: 'approved' } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          ratings: { $push: '$rating' },
        },
      },
    ]);

    if (stats.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          averageRating: 0,
          totalReviews: 0,
          distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        },
      });
    }

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    stats[0].ratings.forEach((rating) => {
      distribution[rating]++;
    });

    res.status(200).json({
      success: true,
      stats: {
        averageRating: Math.round(stats[0].averageRating * 10) / 10,
        totalReviews: stats[0].totalReviews,
        distribution,
      },
    });
  } catch (error) {
    console.error('Error fetching review stats:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Check if user can review a product
// @route   GET /api/reviews/can-review/:productId
// @access  Private
exports.canReview = async (req, res) => {
  try {
    const { productId } = req.params;

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      user: req.user.id,
      product: productId,
    });

    if (existingReview) {
      return res.status(200).json({
        success: true,
        canReview: false,
        reason: 'already_reviewed',
        review: existingReview,
      });
    }

    // Check if user has an order with this product
    const order = await Order.findOne({
      user: req.user.id,
      'items.product': productId,
      orderStatus: { $in: ['delivered', 'ready', 'confirmed', 'preparing'] },
    });

    if (!order) {
      return res.status(200).json({
        success: true,
        canReview: false,
        reason: 'no_purchase',
      });
    }

    res.status(200).json({
      success: true,
      canReview: true,
      order: order._id,
    });
  } catch (error) {
    console.error('Error checking review eligibility:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
