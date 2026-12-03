const mongoose = require('mongoose');

const farmSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a farm name'],
      trim: true,
      maxlength: [100, 'Farm name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [2000, 'Description cannot be more than 2000 characters'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      address: {
        type: String,
        required: [true, 'Please add an address'],
      },
      city: {
        type: String,
        required: [true, 'Please add a city'],
      },
      county: String, // Croatian: županija
      postalCode: String,
      country: {
        type: String,
        default: 'Croatia',
      },
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },
    contact: {
      phone: {
        type: String,
        required: [true, 'Please add a phone number'],
      },
      email: String,
      website: String,
    },
    images: [
      {
        type: String,
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        year: Number,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for getting products of this farm
farmSchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'farm',
  justOne: false,
});

// Virtual for counting products
farmSchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'farm',
  count: true,
});

// Create indexes for query optimization
farmSchema.index({ owner: 1 });
farmSchema.index({ 'location.city': 1 });
farmSchema.index({ 'location.county': 1 });
farmSchema.index({ name: 'text', description: 'text' }); // For text search
farmSchema.index({ isActive: 1, createdAt: -1 }); // For listing active farms
farmSchema.index({ isActive: 1, 'location.city': 1 }); // For city filtering
farmSchema.index({ isActive: 1, 'location.county': 1 }); // For county filtering
farmSchema.index({ owner: 1, isActive: 1 }); // For owner's farms lookup

module.exports = mongoose.model('Farm', farmSchema);