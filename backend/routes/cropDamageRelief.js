const express = require('express');
const router = express.Router();
const reliefService = require('../services/cropDamageReliefService');

/**
 * @route POST /api/crop-damage-relief/apply
 * @desc Submit a new crop damage relief application
 */
router.post('/apply', async (req, res) => {
  try {
    console.log('📋 Received relief application:', JSON.stringify(req.body).substring(0, 200));
    const result = await reliefService.submitReliefApplication(req.body);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Relief application submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting relief application:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to submit relief application'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/application/:id
 * @desc Get relief application by ID
 */
router.get('/application/:id', async (req, res) => {
  try {
    const result = reliefService.getReliefApplication(req.params.id);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching relief application:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch application'
    });
  }
});

/**
 * @route POST /api/crop-damage-relief/applications
 * @desc Get all relief applications with filtering and pagination
 */
router.post('/applications', async (req, res) => {
  try {
    const { filters, page = 1, pageSize = 10 } = req.body;
    const result = reliefService.getReliefApplications(filters, page, pageSize);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching relief applications:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch applications'
    });
  }
});

/**
 * @route PATCH /api/crop-damage-relief/application/:id/status
 * @desc Update application status (Admin)
 */
router.patch('/application/:id/status', async (req, res) => {
  try {
    const { status, changedBy, reason } = req.body;
    const result = reliefService.updateApplicationStatus(
      req.params.id, status, changedBy, reason
    );
    res.json({
      success: true,
      data: result,
      message: 'Application status updated successfully'
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update status'
    });
  }
});

/**
 * @route POST /api/crop-damage-relief/appeal
 * @desc Submit a relief appeal
 */
router.post('/appeal', async (req, res) => {
  try {
    console.log('📋 Received relief appeal:', JSON.stringify(req.body).substring(0, 200));
    const result = reliefService.submitReliefAppeal(req.body);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Appeal submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting appeal:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to submit appeal'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/application/:id/appeals
 * @desc Get appeals for an application
 */
router.get('/application/:id/appeals', async (req, res) => {
  try {
    const result = reliefService.getAppealsByApplication(req.params.id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching appeals:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch appeals'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/application/:id/eligible-appeals
 * @desc Get eligible appeal types for an application
 */
router.get('/application/:id/eligible-appeals', async (req, res) => {
  try {
    const app = reliefService.getReliefApplication(req.params.id);
    if (!app) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    const eligibility = reliefService.getApplicableAppeals(app);
    res.json({ success: true, data: eligibility });
  } catch (error) {
    console.error('Error checking appeal eligibility:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to check eligibility'
    });
  }
});

/**
 * @route PATCH /api/crop-damage-relief/appeal/:id/status
 * @desc Update appeal status
 */
router.patch('/appeal/:id/status', async (req, res) => {
  try {
    const { status, reason } = req.body;
    const result = reliefService.updateAppealStatus(req.params.id, status, reason);
    res.json({
      success: true,
      data: result,
      message: 'Appeal status updated successfully'
    });
  } catch (error) {
    console.error('Error updating appeal status:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to update appeal status'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/reminders
 * @desc Check pending reminders
 */
router.get('/reminders', async (req, res) => {
  try {
    const result = reliefService.checkReminders();
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error checking reminders:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to check reminders'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/dashboard
 * @desc Get dashboard statistics
 */
router.get('/dashboard', async (req, res) => {
  try {
    const result = reliefService.getDashboardStats();
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch dashboard stats'
    });
  }
});

/**
 * @route GET /api/crop-damage-relief/constants
 * @desc Get constants (districts, statuses, appeal types, crop types, etc.)
 */
router.get('/constants', (req, res) => {
  res.json({
    success: true,
    data: {
      districts: reliefService.MAHARASHTRA_DISTRICTS,
      applicationStatuses: reliefService.APPLICATION_STATUSES,
      appealTypes: reliefService.APPEAL_TYPES,
      cropTypes: [
        'तांदूळ', 'गहू', 'ज्वारी', 'बाजरी', 'ऊस', 'कापूस', 'सोयाबीन',
        'मका', 'तूर', 'मूग', 'उडीद', 'हरभरा', 'कांदा', 'बटाटा',
        'टोमॅटो', 'मिरची', 'भाजीपाला', 'फळे', 'इतर'
      ],
      wildAnimals: [
        'डुकर', 'माकड', 'निलगाय', 'हत्ती', 'वाघ/बिबट्या',
        'अस्वल', 'हरण', 'पक्षी', 'इतर'
      ],
      naturalCalamities: [
        'अतिवृष्टी', 'पूर', 'दुष्काळ', 'गारपीट', 'वादळ',
        'अतिउष्णता', 'दंव', 'थंडी', 'इतर'
      ],
      landTypes: ['शेतजमीन', 'बागायत जमीन', 'वन जमीन', 'इतर'],
      areaUnits: ['चौ.मी.', 'गुंठे', 'एकर', 'हेक्टर', 'नग'],
      quantityUnits: ['इंडन', 'किलो', 'क्विंटल'],
      priceUnits: ['किलो', 'क्विंटल', 'इंडन']
    }
  });
});

module.exports = router;
