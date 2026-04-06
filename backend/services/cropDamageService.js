/**
 * Crop Damage Service
 * Handles business logic for crop damage reporting and management
 */

const moment = require('moment');

// In-memory storage for demo purposes
// In a real application, this would be a database
let cropDamageReports = [];
let reportCounter = 1000;

/**
 * Generate a unique report ID
 */
const generateReportId = () => {
  return `DR${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Generate a tracking number
 */
const generateTrackingNumber = () => {
  return `AGRI-${(reportCounter++).toString().padStart(6, '0')}`;
};

/**
 * Validate crop damage report data
 */
const validateCropDamageReport = (reportData) => {
  const errors = [];

  if (!reportData.location || !reportData.location.latitude || !reportData.location.longitude) {
    errors.push('Location coordinates are required');
  }

  if (!reportData.cropType || reportData.cropType.trim() === '') {
    errors.push('Crop type is required');
  }

  if (!reportData.damageType) {
    errors.push('Damage type is required');
  }

  if (!reportData.severity) {
    errors.push('Severity level is required');
  }

  if (!reportData.affectedArea || !reportData.affectedArea.size || reportData.affectedArea.size <= 0) {
    errors.push('Affected area must be greater than 0');
  }

  if (!reportData.description || reportData.description.trim() === '') {
    errors.push('Damage description is required');
  }

  if (!reportData.contactInfo || !reportData.contactInfo.name || !reportData.contactInfo.phone) {
    errors.push('Contact information (name and phone) is required');
  }

  if (!reportData.farmDetails || !reportData.farmDetails.totalFarmSize || reportData.farmDetails.totalFarmSize <= 0) {
    errors.push('Total farm size must be greater than 0');
  }

  return errors;
};

/**
 * Calculate risk assessment based on damage details
 */
const calculateRiskAssessment = (reportData) => {
  let riskScore = 0;
  let riskLevel = 'LOW';
  let urgency = 'NORMAL';

  // Factor in severity
  switch (reportData.severity) {
    case 'critical':
      riskScore += 40;
      break;
    case 'high':
      riskScore += 30;
      break;
    case 'medium':
      riskScore += 20;
      break;
    case 'low':
      riskScore += 10;
      break;
  }

  // Factor in damage type
  switch (reportData.damageType) {
    case 'fire':
    case 'weather_damage':
      riskScore += 20;
      break;
    case 'pest_attack':
    case 'disease':
      riskScore += 15;
      break;
    case 'drought':
    case 'water_logging':
      riskScore += 15;
      break;
    default:
      riskScore += 10;
  }

  // Factor in affected area percentage
  if (reportData.affectedArea.percentage > 75) {
    riskScore += 20;
  } else if (reportData.affectedArea.percentage > 50) {
    riskScore += 15;
  } else if (reportData.affectedArea.percentage > 25) {
    riskScore += 10;
  } else {
    riskScore += 5;
  }

  // Emergency assistance flag
  if (reportData.assistanceRequested && reportData.assistanceRequested.emergency) {
    riskScore += 15;
    urgency = 'URGENT';
  }

  // Determine risk level
  if (riskScore >= 70) {
    riskLevel = 'CRITICAL';
    urgency = 'IMMEDIATE';
  } else if (riskScore >= 50) {
    riskLevel = 'HIGH';
    urgency = 'URGENT';
  } else if (riskScore >= 30) {
    riskLevel = 'MEDIUM';
    urgency = 'NORMAL';
  } else {
    riskLevel = 'LOW';
    urgency = 'NORMAL';
  }

  return {
    riskScore,
    riskLevel,
    urgency,
    priority: urgency === 'IMMEDIATE' ? 1 : urgency === 'URGENT' ? 2 : 3
  };
};

/**
 * Generate immediate actions based on damage type and severity
 */
const generateImmediateActions = (reportData) => {
  const actions = [];
  
  // Common actions for all damage types
  actions.push('Document the damage with photographs from multiple angles');
  actions.push('Preserve evidence until field assessment is completed');
  
  // Damage type specific actions
  switch (reportData.damageType) {
    case 'pest_attack':
      actions.push('Isolate affected areas to prevent spread');
      actions.push('Collect samples of pests for identification');
      actions.push('Avoid using pesticides until expert consultation');
      break;
    
    case 'disease':
      actions.push('Remove and destroy infected plant material');
      actions.push('Disinfect tools and equipment');
      actions.push('Avoid irrigation in affected areas temporarily');
      break;
    
    case 'weather_damage':
      actions.push('Clear drainage channels to prevent waterlogging');
      actions.push('Provide support to lodged plants if possible');
      actions.push('Assess structural damage to irrigation systems');
      break;
    
    case 'fire':
      actions.push('Ensure complete fire extinguishment');
      actions.push('Check for underground fire in organic matter');
      actions.push('Prevent livestock from entering burned areas');
      break;
    
    case 'drought':
      actions.push('Implement water conservation measures immediately');
      actions.push('Apply mulching to conserve soil moisture');
      actions.push('Consider emergency irrigation if available');
      break;
    
    case 'water_logging':
      actions.push('Create drainage channels immediately');
      actions.push('Avoid walking on waterlogged fields');
      actions.push('Monitor for signs of root rot');
      break;
    
    default:
      actions.push('Contact local agricultural extension officer');
      actions.push('Implement appropriate containment measures');
  }
  
  // Severity-based actions
  if (reportData.severity === 'critical' || reportData.severity === 'high') {
    actions.push('Consider partial harvest of unaffected areas');
    actions.push('Prepare for replanting if necessary');
  }
  
  return actions;
};

/**
 * Generate processing timeline based on urgency
 */
const generateProcessingTimeline = (riskAssessment) => {
  switch (riskAssessment.urgency) {
    case 'IMMEDIATE':
      return '24-48 hours';
    case 'URGENT':
      return '2-3 business days';
    case 'NORMAL':
    default:
      return '3-5 business days';
  }
};

/**
 * Generate next steps for the farmer
 */
const generateNextSteps = (reportData, riskAssessment) => {
  const steps = [];
  
  if (riskAssessment.urgency === 'IMMEDIATE') {
    steps.push('Emergency field assessment will be conducted within 24 hours');
  } else {
    steps.push(`Field verification will be conducted within ${generateProcessingTimeline(riskAssessment)}`);
  }
  
  steps.push('Technical assessment report will be generated by agricultural experts');
  steps.push('Compensation eligibility will be evaluated based on government schemes');
  steps.push('You will receive SMS and email updates on report status');
  
  if (reportData.assistanceRequested?.insurance) {
    steps.push('Insurance claim documentation will be prepared');
  }
  
  if (reportData.assistanceRequested?.technical) {
    steps.push('Technical expert will be assigned for ongoing consultation');
  }
  
  return steps;
};

/**
 * Submit a new crop damage report
 */
const submitCropDamageReport = async (reportData) => {
  try {
    console.log('🌾 Processing crop damage report submission...');
    
    // Validate input data
    const validationErrors = validateCropDamageReport(reportData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
    }
    
    // Generate IDs and tracking information
    const reportId = generateReportId();
    const trackingNumber = generateTrackingNumber();
    const submittedAt = new Date().toISOString();
    
    // Calculate risk assessment
    const riskAssessment = calculateRiskAssessment(reportData);
    
    // Generate response data
    const immediateActions = generateImmediateActions(reportData);
    const nextSteps = generateNextSteps(reportData, riskAssessment);
    const estimatedProcessingTime = generateProcessingTimeline(riskAssessment);
    
    // Create complete report object
    const completeReport = {
      ...reportData,
      id: reportId,
      trackingNumber,
      status: 'submitted',
      submittedAt,
      updatedAt: submittedAt,
      riskAssessment,
      timeline: {
        ...reportData.timeline,
        submittedAt: submittedAt.split('T')[0],
      }
    };
    
    // Store the report (in-memory for demo)
    cropDamageReports.push(completeReport);
    
    console.log(`✅ Crop damage report submitted successfully. ID: ${reportId}, Tracking: ${trackingNumber}`);
    
    // Return response data
    return {
      reportId,
      ticketNumber: trackingNumber,
      status: 'submitted',
      estimatedProcessingTime,
      nextSteps,
      immediateActions,
      trackingUrl: `https://agriguru.gov.in/track/${trackingNumber}`,
      emergencyContacts: riskAssessment.urgency === 'IMMEDIATE' ? [
        {
          type: 'Emergency Agricultural Response',
          phone: '1800-XXX-XXXX',
          available: '24/7'
        }
      ] : undefined
    };
    
  } catch (error) {
    console.error('❌ Error submitting crop damage report:', error);
    throw error;
  }
};

/**
 * Get crop damage report by ID
 */
const getCropDamageReport = async (reportId) => {
  try {
    const report = cropDamageReports.find(r => r.id === reportId);
    return report || null;
  } catch (error) {
    console.error('Error fetching crop damage report:', error);
    throw error;
  }
};

/**
 * Get list of crop damage reports with filtering
 */
const getCropDamageReports = async (filters = {}, page = 1, pageSize = 10) => {
  try {
    let filteredReports = [...cropDamageReports];
    
    // Apply filters
    if (filters.damageType && filters.damageType.length > 0) {
      filteredReports = filteredReports.filter(r => filters.damageType.includes(r.damageType));
    }
    
    if (filters.severity && filters.severity.length > 0) {
      filteredReports = filteredReports.filter(r => filters.severity.includes(r.severity));
    }
    
    if (filters.status && filters.status.length > 0) {
      filteredReports = filteredReports.filter(r => filters.status.includes(r.status));
    }
    
    if (filters.cropType && filters.cropType.length > 0) {
      filteredReports = filteredReports.filter(r => 
        filters.cropType.some(crop => 
          r.cropType.toLowerCase().includes(crop.toLowerCase())
        )
      );
    }
    
    // Calculate statistics
    const statistics = calculateStatistics(filteredReports);
    
    // Pagination
    const totalReports = filteredReports.length;
    const totalPages = Math.ceil(totalReports / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedReports = filteredReports.slice(startIndex, endIndex);
    
    return {
      reports: paginatedReports,
      statistics,
      pagination: {
        currentPage: page,
        totalPages,
        totalReports,
        pageSize
      }
    };
    
  } catch (error) {
    console.error('Error fetching crop damage reports:', error);
    throw error;
  }
};

/**
 * Update crop damage report status
 */
const updateCropDamageStatus = async (reportId, status, remarks) => {
  try {
    const reportIndex = cropDamageReports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      throw new Error('Crop damage report not found');
    }
    
    cropDamageReports[reportIndex].status = status;
    cropDamageReports[reportIndex].updatedAt = new Date().toISOString();
    
    if (remarks) {
      if (!cropDamageReports[reportIndex].statusHistory) {
        cropDamageReports[reportIndex].statusHistory = [];
      }
      cropDamageReports[reportIndex].statusHistory.push({
        status,
        remarks,
        timestamp: new Date().toISOString()
      });
    }
    
    return cropDamageReports[reportIndex];
    
  } catch (error) {
    console.error('Error updating crop damage report status:', error);
    throw error;
  }
};

/**
 * Get crop damage statistics
 */
const getCropDamageStatistics = async (filters = {}) => {
  try {
    let reports = [...cropDamageReports];
    
    // Apply same filters as getCropDamageReports
    if (filters.damageType && filters.damageType.length > 0) {
      reports = reports.filter(r => filters.damageType.includes(r.damageType));
    }
    
    if (filters.severity && filters.severity.length > 0) {
      reports = reports.filter(r => filters.severity.includes(r.severity));
    }
    
    return calculateStatistics(reports);
    
  } catch (error) {
    console.error('Error calculating crop damage statistics:', error);
    throw error;
  }
};

/**
 * Track crop damage report by tracking number
 */
const trackCropDamageReport = async (trackingNumber) => {
  try {
    const report = cropDamageReports.find(r => r.trackingNumber === trackingNumber);
    
    if (!report) {
      return null;
    }
    
    return {
      trackingNumber: report.trackingNumber,
      reportId: report.id,
      status: report.status,
      submittedAt: report.submittedAt,
      updatedAt: report.updatedAt,
      estimatedProcessingTime: generateProcessingTimeline(report.riskAssessment),
      statusHistory: report.statusHistory || [],
      contactInfo: {
        phone: report.contactInfo.phone,
        email: report.contactInfo.email
      }
    };
    
  } catch (error) {
    console.error('Error tracking crop damage report:', error);
    throw error;
  }
};

/**
 * Calculate statistics for a set of reports
 */
const calculateStatistics = (reports) => {
  const totalReports = reports.length;
  
  if (totalReports === 0) {
    return {
      totalReports: 0,
      byDamageType: {},
      bySeverity: {},
      byStatus: {},
      totalEstimatedLoss: 0,
      totalCompensationPaid: 0,
      averageProcessingTime: 0,
      recoveryRate: 0
    };
  }
  
  const byDamageType = {};
  const bySeverity = {};
  const byStatus = {};
  let totalEstimatedLoss = 0;
  
  reports.forEach(report => {
    // By damage type
    byDamageType[report.damageType] = (byDamageType[report.damageType] || 0) + 1;
    
    // By severity
    bySeverity[report.severity] = (bySeverity[report.severity] || 0) + 1;
    
    // By status
    byStatus[report.status] = (byStatus[report.status] || 0) + 1;
    
    // Total estimated loss
    if (report.estimatedLoss && report.estimatedLoss.amount) {
      totalEstimatedLoss += report.estimatedLoss.amount;
    }
  });
  
  return {
    totalReports,
    byDamageType,
    bySeverity,
    byStatus,
    totalEstimatedLoss,
    totalCompensationPaid: totalEstimatedLoss * 0.4, // Assume 40% compensation rate
    averageProcessingTime: 3.5, // days
    recoveryRate: 0.65 // 65% recovery rate
  };
};

module.exports = {
  submitCropDamageReport,
  getCropDamageReport,
  getCropDamageReports,
  updateCropDamageStatus,
  getCropDamageStatistics,
  trackCropDamageReport
};
