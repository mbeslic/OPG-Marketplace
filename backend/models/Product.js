const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a product name'],
      trim: true,
      maxlength: [100, 'Product name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      enum: [
        'vegetables',
        'fruits',
        'dairy',
        'meat',
        'eggs',
        'honey',
        'preserves',
        'bakery',
        'beverages',
        'herbs',
        'other',
      ],
    },
    unit: {
      type: String,
      required: [true, 'Please add a unit'],
      enum: ['kg', 'g', 'l', 'ml', 'piece', 'package'],
      default: 'kg',
    },
    stock: {
      type: Number,
      required: [true, 'Please add stock quantity'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: true,
    },
    images: [
      {
        type: String,
      },
    ],
    seasonal: {
      isAvailable: {
        type: Boolean,
        default: true,
      },
      availableMonths: [
        {
          type: Number,
          min: 1,
          max: 12,
        },
      ],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    ratingDistribution: {
      type: Map,
      of: Number,
      default: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Create indexes for query optimization
productSchema.index({ farm: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: 'text', description: 'text' }); // For text search
productSchema.index({ isActive: 1, createdAt: -1 }); // For filtering active products sorted by date
productSchema.index({ isActive: 1, category: 1 }); // For category filtering
productSchema.index({ isActive: 1, farm: 1 }); // For farm products lookup
productSchema.index({ isActive: 1, stock: 1 }); // For stock filtering
productSchema.index({ isActive: 1, price: 1 }); // For price range queries
productSchema.index({ farm: 1, isActive: 1, createdAt: -1 }); // Compound for farm product listing

module.exports = mongoose.model('Product', productSchema);