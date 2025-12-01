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
  },
  {
    timestamps: true,
  }
);

// Create indexes
productSchema.index({ farm: 1 });
productSchema.index({ category: 1 });
productSchema.index({ name: 'text', description: 'text' }); // For text search

module.exports = mongoose.model('Product', productSchema);