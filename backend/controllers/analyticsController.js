const SearchAnalytics = require('../models/SearchAnalytics');

// @desc    Get popular search queries
// @route   GET /api/analytics/popular-searches
// @access  Private (Admin)
exports.getPopularSearches = async (req, res) => {
  try {
    const { days = 30, limit = 10, type } = req.query;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const matchQuery = {
      createdAt: { $gte: daysAgo },
      query: { $ne: '' }, // Exclude empty queries
    };

    if (type) {
      matchQuery.type = type;
    }

    const popularSearches = await SearchAnalytics.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          avgResults: { $avg: '$resultsCount' },
          avgResponseTime: { $avg: '$responseTime' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      {
        $project: {
          query: '$_id',
          count: 1,
          avgResults: { $round: ['$avgResults', 0] },
          avgResponseTime: { $round: ['$avgResponseTime', 0] },
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: popularSearches,
    });
  } catch (error) {
    console.error('Error getting popular searches:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get search performance metrics
// @route   GET /api/analytics/search-performance
// @access  Private (Admin)
exports.getSearchPerformance = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const performance = await SearchAnalytics.aggregate([
      { $match: { createdAt: { $gte: daysAgo } } },
      {
        $group: {
          _id: '$type',
          totalSearches: { $sum: 1 },
          avgResponseTime: { $avg: '$responseTime' },
          avgResults: { $avg: '$resultsCount' },
          zeroResultSearches: {
            $sum: { $cond: [{ $eq: ['$resultsCount', 0] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          type: '$_id',
          totalSearches: 1,
          avgResponseTime: { $round: ['$avgResponseTime', 0] },
          avgResults: { $round: ['$avgResults', 1] },
          zeroResultSearches: 1,
          zeroResultRate: {
            $round: [
              {
                $multiply: [
                  { $divide: ['$zeroResultSearches', '$totalSearches'] },
                  100,
                ],
              },
              2,
            ],
          },
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: performance,
    });
  } catch (error) {
    console.error('Error getting search performance:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get search trends over time
// @route   GET /api/analytics/search-trends
// @access  Private (Admin)
exports.getSearchTrends = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const trends = await SearchAnalytics.aggregate([
      { $match: { createdAt: { $gte: daysAgo } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            type: '$type',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
      {
        $group: {
          _id: '$_id.date',
          searches: {
            $push: {
              type: '$_id.type',
              count: '$count',
            },
          },
          total: { $sum: '$count' },
        },
      },
      {
        $project: {
          date: '$_id',
          searches: 1,
          total: 1,
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: trends,
    });
  } catch (error) {
    console.error('Error getting search trends:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get queries with zero results
// @route   GET /api/analytics/zero-result-searches
// @access  Private (Admin)
exports.getZeroResultSearches = async (req, res) => {
  try {
    const { days = 30, limit = 20 } = req.query;

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const zeroResultSearches = await SearchAnalytics.aggregate([
      {
        $match: {
          createdAt: { $gte: daysAgo },
          resultsCount: 0,
          query: { $ne: '' },
        },
      },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          type: { $first: '$type' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      {
        $project: {
          query: '$_id',
          count: 1,
          type: 1,
          _id: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: zeroResultSearches,
    });
  } catch (error) {
    console.error('Error getting zero result searches:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};
