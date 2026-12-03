const Farm = require('../models/Farm');
const User = require('../models/User');

// @desc    Get all farms
// @route   GET /api/farms
// @access  Public
// @desc    Get all farms with filtering, search, and sorting
// @route   GET /api/farms
// @access  Public
exports.getAllFarms = async (req, res) => {
  try {
    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude from filtering
    const removeFields = ['search', 'sort', 'page', 'limit'];
    removeFields.forEach((param) => delete reqQuery[param]);

    // Start with base query - only active farms
    let query = { isActive: true };

    // Search functionality
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { 'location.city': { $regex: req.query.search, $options: 'i' } },
        { 'location.county': { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // Filter by city
    if (req.query.city) {
      query['location.city'] = { $regex: req.query.city, $options: 'i' };
    }

    // Filter by county
    if (req.query.county) {
      query['location.county'] = { $regex: req.query.county, $options: 'i' };
    }

    // Execute query with lean for better performance
    let result = Farm.find(query)
      .populate('owner', 'name email phone')
      .select('name description location contact images certifications isActive createdAt owner')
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
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Farm.countDocuments(query);

    result = result.skip(startIndex).limit(limit);

    // Execute query
    const farms = await result;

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
      count: farms.length,
      total,
      pagination,
      farms,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single farm
// @route   GET /api/farms/:id
// @access  Public
exports.getFarmById = async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id)
      .populate('owner', 'name email phone profileImage')
      .populate('products');

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    res.status(200).json({
      success: true,
      farm,
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Farm not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new farm
// @route   POST /api/farms
// @access  Private (Farmer only)
exports.createFarm = async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      contact,
      images,
      certifications,
    } = req.body;

    // Validation
    if (!name || !description || !location || !contact) {
      return res.status(400).json({ 
        message: 'Please provide name, description, location, and contact information' 
      });
    }

    if (!location.address || !location.city || !contact.phone) {
      return res.status(400).json({ 
        message: 'Please provide complete location (address, city) and contact phone' 
      });
    }

    // Check if user already has a farm - use lean and only check _id
    const existingFarm = await Farm.findOne({ owner: req.user.id }).select('_id').lean();
    if (existingFarm) {
      return res.status(400).json({
        message: 'You already have a farm. Please edit your existing farm.'
      });
    }

    // Create farm
    const farm = await Farm.create({
      name,
      description,
      location,
      contact,
      images,
      certifications,
      owner: req.user.id,
    });

    res.status(201).json({
      success: true,
      farm,
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update farm
// @route   PUT /api/farms/:id
// @access  Private (Farm owner or Admin)
exports.updateFarm = async (req, res) => {
  try {
    let farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Check ownership (owner or admin can update)
    if (farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Not authorized to update this farm' 
      });
    }

    // Update farm
    farm = await Farm.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      farm,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete farm
// @route   DELETE /api/farms/:id
// @access  Private (Farm owner or Admin)
exports.deleteFarm = async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Check ownership
    if (farm.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Not authorized to delete this farm' 
      });
    }

    await farm.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Farm deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get farms by owner
// @route   GET /api/farms/owner/:userId
// @access  Public
exports.getFarmsByOwner = async (req, res) => {
  try {
    const farms = await Farm.find({
      owner: req.params.userId,
      isActive: true
    })
      .populate('owner', 'name email')
      .lean();

    res.status(200).json({
      success: true,
      count: farms.length,
      farms,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get my farms (logged in farmer)
// @route   GET /api/farms/my
// @access  Private (Farmer)
exports.getMyFarms = async (req, res) => {
  try {
    const farms = await Farm.find({ owner: req.user.id }).lean();

    res.status(200).json({
      success: true,
      count: farms.length,
      farms,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get farm statistics
// @route   GET /api/farms/:id/stats
// @access  Public
exports.getFarmStats = async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Get product count (we'll implement products in Day 5)
    const Product = require('../models/Product');
    const productCount = await Product.countDocuments({ 
      farm: req.params.id,
      isActive: true 
    });

    // Get categories available (we'll implement this after products exist)
    const categories = await Product.distinct('category', { 
      farm: req.params.id,
      isActive: true 
    });

    // Calculate average rating (placeholder for future review system)
    const avgRating = 0; // Will implement in reviews phase

    const stats = {
      farmId: farm._id,
      farmName: farm.name,
      productCount,
      categoriesCount: categories.length,
      categories,
      averageRating: avgRating,
      memberSince: farm.createdAt,
      lastUpdated: farm.updatedAt,
    };

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Toggle farm active status
// @route   PUT /api/farms/:id/toggle-active
// @access  Private (Admin only)
exports.toggleFarmActive = async (req, res) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Toggle the active status
    farm.isActive = !farm.isActive;
    await farm.save();

    res.status(200).json({
      success: true,
      message: `Farm ${farm.isActive ? 'activated' : 'deactivated'} successfully`,
      farm,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all farms (including inactive) - Admin only
// @route   GET /api/farms/admin/all
// @access  Private (Admin only)
exports.getAllFarmsAdmin = async (req, res) => {
  try {
    const farms = await Farm.find()
      .populate('owner', 'name email phone')
      .sort('-createdAt');

    // Separate active and inactive
    const activeFarms = farms.filter(f => f.isActive);
    const inactiveFarms = farms.filter(f => !f.isActive);

    res.status(200).json({
      success: true,
      total: farms.length,
      active: activeFarms.length,
      inactive: inactiveFarms.length,
      farms,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};