const Product = require('../models/Product');
const Farm = require('../models/Farm');

// @desc    Advanced product search with filters
// @route   GET /api/search/products
// @access  Public
exports.searchProducts = async (req, res) => {
  try {
    const {
      q, // search query
      category,
      minPrice,
      maxPrice,
      inStock,
      location, // city or county
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = req.query;

    // Build query
    let query = {};

    // Text search
    if (q) {
      query.$text = { $search: q };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Stock filter
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Location filter (search by farm location)
    if (location) {
      const farms = await Farm.find({
        $or: [
          { 'location.city': { $regex: location, $options: 'i' } },
          { 'location.county': { $regex: location, $options: 'i' } },
        ],
      }).select('_id');

      const farmIds = farms.map(farm => farm._id);
      query.farm = { $in: farmIds };
    }

    // Build sort object
    let sort = {};
    if (q && !sortBy) {
      // If text search, sort by relevance score
      sort = { score: { $meta: 'textScore' } };
    } else {
      // Custom sort
      const sortField = sortBy || 'createdAt';
      const sortOrder = order === 'asc' ? 1 : -1;
      sort[sortField] = sortOrder;
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    let productsQuery = Product.find(query)
      .populate('farm', 'name location.city location.county')
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    // Add text score if searching
    if (q) {
      productsQuery = productsQuery.select({ score: { $meta: 'textScore' } });
    }

    const products = await productsQuery;

    // Get total count for pagination
    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    console.error('Error searching products:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Advanced farm search with filters
// @route   GET /api/search/farms
// @access  Public
exports.searchFarms = async (req, res) => {
  try {
    const {
      q, // search query
      city,
      county,
      hasProducts = 'true', // only show farms with products
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = req.query;

    // Build query
    let query = { isActive: true };

    // Text search
    if (q) {
      query.$text = { $search: q };
    }

    // City filter
    if (city) {
      query['location.city'] = { $regex: city, $options: 'i' };
    }

    // County filter
    if (county) {
      query['location.county'] = { $regex: county, $options: 'i' };
    }

    // Build sort object
    let sort = {};
    if (q && !sortBy) {
      // If text search, sort by relevance score
      sort = { score: { $meta: 'textScore' } };
    } else {
      // Custom sort
      const sortField = sortBy || 'createdAt';
      const sortOrder = order === 'asc' ? 1 : -1;
      sort[sortField] = sortOrder;
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    let farmsQuery = Farm.find(query)
      .populate('owner', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    // Add text score if searching
    if (q) {
      farmsQuery = farmsQuery.select({ score: { $meta: 'textScore' } });
    }

    let farms = await farmsQuery;

    // Filter farms with products if requested
    if (hasProducts === 'true') {
      const farmsWithProducts = await Promise.all(
        farms.map(async (farm) => {
          const productCount = await Product.countDocuments({ farm: farm._id });
          return { ...farm.toObject(), productCount };
        })
      );
      farms = farmsWithProducts.filter(farm => farm.productCount > 0);
    } else {
      // Add product count to all farms
      farms = await Promise.all(
        farms.map(async (farm) => {
          const productCount = await Product.countDocuments({ farm: farm._id });
          return { ...farm.toObject(), productCount };
        })
      );
    }

    // Get total count for pagination
    const total = await Farm.countDocuments(query);

    res.status(200).json({
      success: true,
      count: farms.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      farms,
    });
  } catch (error) {
    console.error('Error searching farms:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Global search (products and farms)
// @route   GET /api/search/global
// @access  Public
exports.globalSearch = async (req, res) => {
  try {
    const { q, limit = 5 } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Please provide a search query' });
    }

    const limitNum = parseInt(limit, 10);

    // Search products
    const products = await Product.find({ $text: { $search: q } })
      .populate('farm', 'name location.city')
      .select({ score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .limit(limitNum);

    // Search farms
    const farms = await Farm.find({ $text: { $search: q }, isActive: true })
      .populate('owner', 'name')
      .select({ score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .limit(limitNum);

    res.status(200).json({
      success: true,
      results: {
        products: {
          count: products.length,
          data: products,
        },
        farms: {
          count: farms.length,
          data: farms,
        },
      },
    });
  } catch (error) {
    console.error('Error in global search:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get search suggestions (autocomplete)
// @route   GET /api/search/suggestions
// @access  Public
exports.getSearchSuggestions = async (req, res) => {
  try {
    const { q, type = 'all', limit = 5 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({ message: 'Query must be at least 2 characters' });
    }

    const limitNum = parseInt(limit, 10);
    const suggestions = [];

    if (type === 'all' || type === 'products') {
      const products = await Product.find({
        name: { $regex: q, $options: 'i' },
      })
        .select('name category')
        .limit(limitNum);

      suggestions.push(
        ...products.map((p) => ({
          type: 'product',
          id: p._id,
          text: p.name,
          category: p.category,
        }))
      );
    }

    if (type === 'all' || type === 'farms') {
      const farms = await Farm.find({
        name: { $regex: q, $options: 'i' },
        isActive: true,
      })
        .select('name location.city')
        .limit(limitNum);

      suggestions.push(
        ...farms.map((f) => ({
          type: 'farm',
          id: f._id,
          text: f.name,
          location: f.location.city,
        }))
      );
    }

    res.status(200).json({
      success: true,
      suggestions,
    });
  } catch (error) {
    console.error('Error getting search suggestions:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get available filter options
// @route   GET /api/search/filters
// @access  Public
exports.getFilterOptions = async (req, res) => {
  try {
    // Get unique categories
    const categories = await Product.distinct('category');

    // Get price range
    const priceRange = await Product.aggregate([
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
        },
      },
    ]);

    // Get unique cities
    const cities = await Farm.distinct('location.city');

    // Get unique counties
    const counties = await Farm.distinct('location.county');

    res.status(200).json({
      success: true,
      filters: {
        categories: categories.filter(Boolean).sort(),
        priceRange: priceRange[0] || { minPrice: 0, maxPrice: 0 },
        cities: cities.filter(Boolean).sort(),
        counties: counties.filter(Boolean).sort(),
      },
    });
  } catch (error) {
    console.error('Error getting filter options:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
