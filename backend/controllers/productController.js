const Product = require('../models/Product');
const Farm = require('../models/Farm');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res) => {
  try {
    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude from filtering
    const removeFields = ['search', 'sort', 'page', 'limit'];
    removeFields.forEach((param) => delete reqQuery[param]);

    // Start with base query - only active products
    let query = { isActive: true };

    // Search functionality
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by farm
    if (req.query.farm) {
      query.farm = req.query.farm;
    }

    // Filter by price range
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) {
        query.price.$gte = parseFloat(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        query.price.$lte = parseFloat(req.query.maxPrice);
      }
    }

    // Filter by availability (in stock)
    if (req.query.inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Execute query with lean for better performance
    let result = Product.find(query)
      .populate('farm', 'name location.city contact.phone')
      .select('name description price category unit stock images seasonal createdAt farm')
      .lean();

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      result = result.sort(sortBy);
    } else {
      // Default sort by newest first
      result = result.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Product.countDocuments(query);

    result = result.skip(startIndex).limit(limit);

    // Execute query
    const products = await result;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pagination,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('farm', 'name description location contact owner')
      .populate({
        path: 'farm',
        populate: {
          path: 'owner',
          select: 'name email phone',
        },
      });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Farmer only)
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      unit,
      stock,
      farm,
      images,
      seasonal,
    } = req.body;

    // Validation
    if (!name || !description || !price || !category || !unit || stock === undefined || !farm) {
      return res.status(400).json({
        message: 'Please provide all required fields: name, description, price, category, unit, stock, farm',
      });
    }

    // Check if farm exists - use lean for read-only query
    const farmExists = await Farm.findById(farm).select('owner').lean();
    if (!farmExists) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Check if user owns the farm
    if (farmExists.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Not authorized to add products to this farm',
      });
    }

    // Create product
    const product = await Product.create({
      name,
      description,
      price,
      category,
      unit,
      stock,
      farm,
      images,
      seasonal,
    });

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Farm owner or Admin)
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id).populate('farm');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check ownership (farm owner or admin can update)
    if (product.farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Not authorized to update this product',
      });
    }

    // Update product
    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('farm', 'name location.city');

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Farm owner or Admin)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('farm');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check ownership
    if (product.farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Not authorized to delete this product',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get products by farm
// @route   GET /api/products/farm/:farmId
// @access  Public
exports.getProductsByFarm = async (req, res) => {
  try {
    const products = await Product.find({
      farm: req.params.farmId,
      isActive: true,
    })
      .select('name description price category unit stock images seasonal createdAt')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get my products (logged in farmer's products)
// @route   GET /api/products/my/products
// @access  Private (Farmer)
exports.getMyProducts = async (req, res) => {
  try {
    // Find user's farm(s) - use lean and select only _id
    const farms = await Farm.find({ owner: req.user.id }).select('_id').lean();
    const farmIds = farms.map((farm) => farm._id);

    // Get all products from user's farms
    const products = await Product.find({ farm: { $in: farmIds } })
      .populate('farm', 'name')
      .sort('-createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get available product categories
// @route   GET /api/products/categories/list
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    // Use aggregation to get counts in a single query (much faster than N queries)
    const categoriesWithCount = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { name: '$_id', count: 1, _id: 0 } },
      { $sort: { name: 1 } }
    ]);

    res.status(200).json({
      success: true,
      count: categoriesWithCount.length,
      categories: categoriesWithCount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get product statistics
// @route   GET /api/products/stats/overview
// @access  Public
exports.getProductStats = async (req, res) => {
  try {
    // Total products
    const totalProducts = await Product.countDocuments({ isActive: true });

    // Products by category
    const productsByCategory = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Average price
    const avgPriceResult = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avgPrice: { $avg: '$price' } } },
    ]);
    const avgPrice = avgPriceResult.length > 0 ? avgPriceResult[0].avgPrice : 0;

    // Low stock products (less than 10)
    const lowStockCount = await Product.countDocuments({
      isActive: true,
      stock: { $lt: 10 },
    });

    // Out of stock products
    const outOfStockCount = await Product.countDocuments({
      isActive: true,
      stock: 0,
    });

    // Most expensive product
    const mostExpensive = await Product.findOne({ isActive: true })
      .sort('-price')
      .select('name price category')
      .lean();

    // Cheapest product
    const cheapest = await Product.findOne({ isActive: true })
      .sort('price')
      .select('name price category')
      .lean();

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        productsByCategory,
        averagePrice: avgPrice.toFixed(2),
        lowStockCount,
        outOfStockCount,
        mostExpensive,
        cheapest,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get low stock products
// @route   GET /api/products/alerts/low-stock
// @access  Private (Farmer - own products, Admin - all)
exports.getLowStockProducts = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;

    let query = {
      isActive: true,
      stock: { $lt: threshold },
    };

    // If user is farmer (not admin), only show their products
    if (req.user.role === 'farmer') {
      const farms = await Farm.find({ owner: req.user.id }).select('_id').lean();
      const farmIds = farms.map((farm) => farm._id);
      query.farm = { $in: farmIds };
    }

    const products = await Product.find(query)
      .populate('farm', 'name')
      .sort('stock')
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      threshold,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get out of stock products
// @route   GET /api/products/alerts/out-of-stock
// @access  Private (Farmer - own products, Admin - all)
exports.getOutOfStockProducts = async (req, res) => {
  try {
    let query = {
      isActive: true,
      stock: 0,
    };

    // If user is farmer, only show their products
    if (req.user.role === 'farmer') {
      const farms = await Farm.find({ owner: req.user.id }).select('_id').lean();
      const farmIds = farms.map((farm) => farm._id);
      query.farm = { $in: farmIds };
    }

    const products = await Product.find(query)
      .populate('farm', 'name')
      .sort('-updatedAt')
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Bulk update product stock
// @route   PUT /api/products/bulk/update-stock
// @access  Private (Farmer - own products, Admin - all)
exports.bulkUpdateStock = async (req, res) => {
  try {
    const { updates } = req.body; // Array of { productId, stock }

    if (!updates || !Array.isArray(updates)) {
      return res.status(400).json({
        message: 'Please provide updates array with productId and stock',
      });
    }

    const results = [];

    for (const update of updates) {
      const { productId, stock } = update;

      const product = await Product.findById(productId).populate('farm');

      if (!product) {
        results.push({
          productId,
          success: false,
          message: 'Product not found',
        });
        continue;
      }

      // Check authorization
      if (
        req.user.role !== 'admin' &&
        product.farm.owner.toString() !== req.user.id
      ) {
        results.push({
          productId,
          success: false,
          message: 'Not authorized',
        });
        continue;
      }

      product.stock = stock;
      await product.save();

      results.push({
        productId,
        success: true,
        newStock: stock,
      });
    }

    res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Toggle product active status
// @route   PUT /api/products/:id/toggle-active
// @access  Private (Admin only)
exports.toggleProductActive = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.status(200).json({
      success: true,
      message: `Product ${product.isActive ? 'activated' : 'deactivated'} successfully`,
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all products (including inactive) - Admin only
// @route   GET /api/products/admin/all
// @access  Private (Admin only)
exports.getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('farm', 'name owner')
      .populate({
        path: 'farm',
        populate: {
          path: 'owner',
          select: 'name email',
        },
      })
      .sort('-createdAt');

    const activeProducts = products.filter((p) => p.isActive);
    const inactiveProducts = products.filter((p) => !p.isActive);

    res.status(200).json({
      success: true,
      total: products.length,
      active: activeProducts.length,
      inactive: inactiveProducts.length,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};