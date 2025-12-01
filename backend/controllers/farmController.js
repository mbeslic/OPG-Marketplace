const Farm = require('../models/Farm');
const User = require('../models/User');

// @desc    Get all farms
// @route   GET /api/farms
// @access  Public
exports.getAllFarms = async (req, res) => {
  try {
    const farms = await Farm.find({ isActive: true })
      .populate('owner', 'name email phone')
      .sort('-createdAt');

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

    // Check if user already has a farm (optional - remove if farmers can have multiple farms)
    const existingFarm = await Farm.findOne({ owner: req.user.id });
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
    }).populate('owner', 'name email');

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
    const farms = await Farm.find({ owner: req.user.id });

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