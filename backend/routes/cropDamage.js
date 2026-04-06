const express = require('express');
const router = express.Router();
const cropDamageService = require('../services/cropDamageService');

/**
 * @route POST /api/crop-damage/submit
 * @desc Submit a new crop damage report
 * @access Public
 */
router.post('/submit', async (req, res) => {
  try {
    console.log('📋 Received crop damage report:', req.body);
    
    const result = await cropDamageService.submitCropDamageReport(req.body);
    
    res.status(201).json({
      success: true,
      data: result,
      message: 'Crop damage report submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting crop damage report:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to submit crop damage report'
    });
  }
});

/**
 * @route GET /api/crop-damage/report/:reportId
 * @desc Get crop damage report by ID
 * @access Public
 */
router.get('/report/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    const result = await cropDamageService.getCropDamageReport(reportId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Crop damage report not found'
      });
    }
    
    res.json({
      success: true,
      data: result,
      message: 'Crop damage report retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching crop damage report:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch crop damage report'
    });
  }
});

/**
 * @route POST /api/crop-damage/reports
 * @desc Get list of crop damage reports with filtering
 * @access Public
 */
router.post('/reports', async (req, res) => {
  try {
    const { filters, page = 1, pageSize = 10 } = req.body;
    const result = await cropDamageService.getCropDamageReports(filters, page, pageSize);
    
    res.json({
      success: true,
      data: result,
      message: 'Crop damage reports retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching crop damage reports:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch crop damage reports'
    });
  }
});

/**
 * @route PATCH /api/crop-damage/report/:reportId/status
 * @desc Update crop damage report status
 * @access Public
 */
router.patch('/report/:reportId/status', async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status, remarks } = req.body;
    
    const result = await cropDamageService.updateCropDamageStatus(reportId, status, remarks);
    
    res.json({
      success: true,
      data: result,
      message: 'Crop damage report status updated successfully'
    });
  } catch (error) {
    console.error('Error updating crop damage report status:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to update crop damage report status'
    });
  }
});

/**
 * @route POST /api/crop-damage/report/:reportId/images
 * @desc Upload images for crop damage report
 * @access Public
 */
router.post('/report/:reportId/images', async (req, res) => {
  try {
    const { reportId } = req.params;
    // For now, we'll simulate image upload success
    // In a real implementation, you would use multer or similar middleware
    
    const result = {
      reportId,
      uploadedImages: [],
      message: 'Images uploaded successfully (simulated)'
    };
    
    res.json({
      success: true,
      data: result,
      message: 'Images uploaded successfully'
    });
  } catch (error) {
    console.error('Error uploading crop damage images:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to upload crop damage images'
    });
  }
});

/**
 * @route POST /api/crop-damage/statistics
 * @desc Get crop damage statistics
 * @access Public
 */
router.post('/statistics', async (req, res) => {
  try {
    const { filters } = req.body;
    const result = await cropDamageService.getCropDamageStatistics(filters);
    
    res.json({
      success: true,
      data: result,
      message: 'Crop damage statistics retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching crop damage statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to fetch crop damage statistics'
    });
  }
});

/**
 * @route GET /api/crop-damage/track/:trackingNumber
 * @desc Track crop damage report status
 * @access Public
 */
router.get('/track/:trackingNumber', async (req, res) => {
  try {
    const { trackingNumber } = req.params;
    const result = await cropDamageService.trackCropDamageReport(trackingNumber);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Tracking number not found'
      });
    }
    
    res.json({
      success: true,
      data: result,
      message: 'Crop damage report tracking information retrieved successfully'
    });
  } catch (error) {
    console.error('Error tracking crop damage report:', error);
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message || 'Failed to track crop damage report'
    });
  }
});

module.exports = router;
