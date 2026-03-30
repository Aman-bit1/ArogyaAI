const Report = require('../models/Report');
const mongoose = require('mongoose');

/**
 * Get all reports for current user
 */
exports.getReports = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reports = await Report.find({ userId: req.user.id })
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Report.countDocuments({ userId: req.user.id });

    res.json({
      success: true,
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports'
    });
  }
};

/**
 * Get single report by ID
 */
exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      userId: req.user.id
    }).select('-__v');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Get report error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch report'
    });
  }
};

/**
 * Delete report by ID
 */
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Optional: Delete associated files
    const fs = require('fs');
    const path = require('path');
    
    if (report.imagePath) {
      const filePath = path.join(__dirname, '../', report.imagePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error('Delete report error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete report'
    });
  }
};

/**
 * Get report statistics for dashboard
 */
exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const totalReports = await Report.countDocuments({ userId });
    
    const emergencyCount = await Report.countDocuments({ 
      userId, 
      isEmergency: true 
    });
    
    const recentReports = await Report.find({ userId })
      .select('riskLevel createdAt')
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Group by risk level
    const riskDistribution = await Report.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
    ]);
    
    const riskStats = {
      Low: 0,
      Moderate: 0,
      High: 0,
      Emergency: 0
    };
    
    riskDistribution.forEach(item => {
      if (riskStats.hasOwnProperty(item._id)) {
        riskStats[item._id] = item.count;
      }
    });

    res.json({
      success: true,
      stats: {
        totalReports,
        emergencyCount,
        recentReports,
        riskDistribution: riskStats
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
};
