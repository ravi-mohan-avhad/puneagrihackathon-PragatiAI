/**
 * Crop Damage Relief Service
 * Handles crop damage relief applications, appeals, and workflow management
 * for claims due to wild animal damage and natural calamities
 */

const moment = require('moment');

// In-memory storage for demo purposes
let reliefApplications = [];
let reliefAppeals = [];
let statusChangeLogs = [];
let applicationCounter = 1000;
let appealCounter = 500;

// ==========================================
// CONSTANTS
// ==========================================

const MAHARASHTRA_DISTRICTS = [
  'अहमदनगर', 'अकोला', 'अमरावती', 'औरंगाबाद', 'भंडारा', 'बीड',
  'बुलढाणा', 'चंद्रपूर', 'धुळे', 'गडचिरोली', 'गोंदिया', 'हिंगोली',
  'जळगाव', 'जालना', 'कोल्हापूर', 'लातूर', 'मुंबई शहर', 'मुंबई उपनगर',
  'नागपूर', 'नांदेड', 'नंदुरबार', 'नाशिक', 'उस्मानाबाद', 'पालघर',
  'परभणी', 'पुणे', 'रायगड', 'रत्नागिरी', 'सांगली', 'सातारा',
  'सिंधुदुर्ग', 'सोलापूर', 'ठाणे', 'वर्धा', 'वाशिम', 'यवतमाळ',
];

const APPLICATION_STATUSES = [
  'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED',
  'APPROVED', 'REJECTED', 'PAYMENT_PENDING', 'COMPLETED'
];

const APPEAL_TYPES = [
  'TYPE1_APPLICATION_REJECTED',
  'TYPE2_PANCHANAMA_NOT_DONE',
  'TYPE3_PAYMENT_NOT_RECEIVED',
  'TYPE4_AMOUNT_UNSATISFACTORY'
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const generateApplicationId = () => {
  return `RLF-${(applicationCounter++).toString().padStart(6, '0')}`;
};

const generateAppealId = () => {
  return `APL-${(appealCounter++).toString().padStart(6, '0')}`;
};

const daysBetween = (from, to) => {
  const diffTime = Math.abs(new Date(to).getTime() - new Date(from).getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// ==========================================
// APPLICATION METHODS
// ==========================================

/**
 * Submit a new crop damage relief application
 */
const submitReliefApplication = (applicationData) => {
  const errors = validateApplication(applicationData);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  const applicationId = generateApplicationId();
  const now = new Date().toISOString();

  // Calculate total estimated loss from damage entries
  const totalEstimatedLoss = (applicationData.damageEntries || []).reduce(
    (sum, entry) => sum + (entry.estimatedLoss || 0), 0
  );

  const application = {
    id: applicationId,
    ...applicationData,
    totalEstimatedLoss,
    status: 'SUBMITTED',
    submissionDate: now,
    createdAt: now,
    updatedAt: now,
    isSynced: true,
    appeals: [],
    statusHistory: [{
      fromStatus: null,
      toStatus: 'SUBMITTED',
      changedAt: now,
      changedBy: applicationData.applicantName || 'System',
      reason: 'Application submitted'
    }]
  };

  reliefApplications.push(application);

  // Log status change
  statusChangeLogs.push({
    id: `SCL-${Date.now()}`,
    applicationId,
    fromStatus: null,
    toStatus: 'SUBMITTED',
    changedBy: applicationData.applicantName || 'System',
    reason: 'Application submitted',
    changedAt: now
  });

  return {
    applicationId,
    status: 'SUBMITTED',
    submissionDate: now,
    totalEstimatedLoss,
    message: 'पीक नुकसान भरपाई अर्ज यशस्वीरित्या सबमिट केला.',
    nextSteps: [
      'तुमचा अर्ज पुनरावलोकनासाठी पाठवला आहे.',
      'अर्ज स्वीकारल्यानंतर १४ दिवसांत पंचनामा केला जाईल.',
      'पंचनामा पूर्ण झाल्यानंतर २६ दिवसांत भरपाई दिली जाईल.',
      'तुमचा अर्ज क्रमांक सुरक्षित ठेवा: ' + applicationId
    ],
    estimatedProcessingTime: '30-45 दिवस'
  };
};

/**
 * Validate application data
 */
const validateApplication = (data) => {
  const errors = [];

  if (!data.applicantName || data.applicantName.trim().length < 2) {
    errors.push('अर्जदाराचे नाव आवश्यक आहे (किमान 2 अक्षरे)');
  }
  if (!data.address || data.address.trim() === '') {
    errors.push('पत्ता आवश्यक आहे');
  }
  if (!data.taluka || data.taluka.trim() === '') {
    errors.push('तालुका आवश्यक आहे');
  }
  if (!data.district || data.district.trim() === '') {
    errors.push('जिल्हा आवश्यक आहे');
  }
  if (!data.mobileNumber || !/^[6-9]\d{9}$/.test(data.mobileNumber)) {
    errors.push('वैध मोबाईल नंबर आवश्यक आहे (10 अंक, 6-9 ने सुरू)');
  }
  if (!data.damageEntries || data.damageEntries.length === 0) {
    errors.push('किमान एक नुकसान नोंद आवश्यक आहे');
  }
  if (!data.surveyNumber || data.surveyNumber.trim().length < 2) {
    errors.push('सर्व्हे नंबर आवश्यक आहे (किमान 2 अक्षरे)');
  }
  if (!data.boundaryEast || !data.boundaryWest || !data.boundaryNorth || !data.boundarySouth) {
    errors.push('सर्व चतुःसीमा आवश्यक आहेत');
  }
  if (!data.bankAccountNumber || !/^\d{9,18}$/.test(data.bankAccountNumber)) {
    errors.push('वैध बँक खाते क्रमांक आवश्यक आहे (9-18 अंक)');
  }

  return errors;
};

/**
 * Get a relief application by ID
 */
const getReliefApplication = (applicationId) => {
  const app = reliefApplications.find(a => a.id === applicationId);
  if (!app) return null;

  // Attach appeals
  const appeals = reliefAppeals.filter(a => a.applicationId === applicationId);
  return { ...app, appeals };
};

/**
 * Get all relief applications with pagination and filtering
 */
const getReliefApplications = (filters = {}, page = 1, pageSize = 10) => {
  let filtered = [...reliefApplications];

  if (filters.status) {
    filtered = filtered.filter(a => a.status === filters.status);
  }
  if (filters.district) {
    filtered = filtered.filter(a => a.district === filters.district);
  }
  if (filters.applicantName) {
    filtered = filtered.filter(a =>
      a.applicantName.toLowerCase().includes(filters.applicantName.toLowerCase())
    );
  }
  if (filters.mobileNumber) {
    filtered = filtered.filter(a => a.mobileNumber === filters.mobileNumber);
  }
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(a =>
      a.id.toLowerCase().includes(searchLower) ||
      a.applicantName.toLowerCase().includes(searchLower) ||
      a.surveyNumber?.toLowerCase().includes(searchLower) ||
      a.mobileNumber?.includes(searchLower)
    );
  }

  // Sort by submission date, newest first
  filtered.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate));

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const start = (page - 1) * pageSize;
  const paginatedResults = filtered.slice(start, start + pageSize);

  // Attach appeals to each application
  const results = paginatedResults.map(app => ({
    ...app,
    appeals: reliefAppeals.filter(a => a.applicationId === app.id)
  }));

  return {
    applications: results,
    pagination: {
      currentPage: page,
      totalPages,
      totalCount,
      pageSize
    },
    statistics: {
      total: reliefApplications.length,
      submitted: reliefApplications.filter(a => a.status === 'SUBMITTED').length,
      underReview: reliefApplications.filter(a => a.status === 'UNDER_REVIEW').length,
      accepted: reliefApplications.filter(a => a.status === 'ACCEPTED').length,
      approved: reliefApplications.filter(a => a.status === 'APPROVED').length,
      rejected: reliefApplications.filter(a => a.status === 'REJECTED').length,
      paymentPending: reliefApplications.filter(a => a.status === 'PAYMENT_PENDING').length,
      completed: reliefApplications.filter(a => a.status === 'COMPLETED').length,
    }
  };
};

/**
 * Update application status (Admin)
 */
const updateApplicationStatus = (applicationId, newStatus, changedBy, reason) => {
  const appIndex = reliefApplications.findIndex(a => a.id === applicationId);
  if (appIndex === -1) {
    throw new Error('Application not found');
  }

  if (!APPLICATION_STATUSES.includes(newStatus)) {
    throw new Error('Invalid status');
  }

  const app = reliefApplications[appIndex];
  const oldStatus = app.status;
  const now = new Date().toISOString();

  // Update workflow dates based on status
  if (newStatus === 'ACCEPTED' || newStatus === 'APPROVED') {
    app.panchanamaDueDate = moment().add(14, 'days').toISOString();
  }
  if (newStatus === 'PAYMENT_PENDING') {
    app.panchanamaCompletedDate = now;
    app.paymentDueDate = moment().add(26, 'days').toISOString();
  }
  if (newStatus === 'COMPLETED') {
    app.paymentReceivedDate = now;
  }

  app.status = newStatus;
  app.updatedAt = now;

  // Add to status history
  if (!app.statusHistory) app.statusHistory = [];
  app.statusHistory.push({
    fromStatus: oldStatus,
    toStatus: newStatus,
    changedAt: now,
    changedBy: changedBy || 'Admin',
    reason: reason || ''
  });

  reliefApplications[appIndex] = app;

  // Log status change
  statusChangeLogs.push({
    id: `SCL-${Date.now()}`,
    applicationId,
    fromStatus: oldStatus,
    toStatus: newStatus,
    changedBy: changedBy || 'Admin',
    reason: reason || '',
    changedAt: now
  });

  return app;
};

// ==========================================
// APPEAL METHODS
// ==========================================

/**
 * Submit a relief appeal
 */
const submitReliefAppeal = (appealData) => {
  const errors = validateAppeal(appealData);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  // Verify application exists
  const app = reliefApplications.find(a => a.id === appealData.applicationId);
  if (!app) {
    throw new Error('Application not found');
  }

  // Verify appeal eligibility
  const eligibility = getApplicableAppeals(app);
  const appealTypeKey = `canFile${appealData.appealType.replace('TYPE', 'Type')}`;

  const appealId = generateAppealId();
  const now = new Date().toISOString();

  const appeal = {
    id: appealId,
    ...appealData,
    status: 'SUBMITTED',
    appealDate: now,
    createdAt: now,
    updatedAt: now,
    isSynced: true
  };

  reliefAppeals.push(appeal);

  return {
    appealId,
    applicationId: appealData.applicationId,
    status: 'SUBMITTED',
    appealDate: now,
    message: 'अपील यशस्वीरित्या नोंदवली.',
    nextSteps: [
      'तुमची अपील पुनरावलोकनासाठी पाठवली आहे.',
      'अपील क्रमांक सुरक्षित ठेवा: ' + appealId,
      'अपील स्थिती तपासत रहा.'
    ]
  };
};

/**
 * Validate appeal data
 */
const validateAppeal = (data) => {
  const errors = [];

  if (!data.applicationId) {
    errors.push('अर्ज क्रमांक आवश्यक आहे');
  }
  if (!data.appealType || !APPEAL_TYPES.includes(data.appealType)) {
    errors.push('वैध अपील प्रकार आवश्यक आहे');
  }
  if (!data.reason || data.reason.trim() === '') {
    errors.push('अपीलचे कारण आवश्यक आहे');
  }
  if (!data.appealLevel || ![1, 2].includes(data.appealLevel)) {
    errors.push('अपील स्तर (1 किंवा 2) आवश्यक आहे');
  }

  return errors;
};

/**
 * Get appeals for an application
 */
const getAppealsByApplication = (applicationId) => {
  return reliefAppeals.filter(a => a.applicationId === applicationId);
};

/**
 * Update appeal status
 */
const updateAppealStatus = (appealId, newStatus, reason) => {
  const appealIndex = reliefAppeals.findIndex(a => a.id === appealId);
  if (appealIndex === -1) {
    throw new Error('Appeal not found');
  }

  const now = new Date().toISOString();
  reliefAppeals[appealIndex].status = newStatus;
  reliefAppeals[appealIndex].updatedAt = now;
  if (reason) reliefAppeals[appealIndex].responseReason = reason;

  return reliefAppeals[appealIndex];
};

// ==========================================
// WORKFLOW RULES
// ==========================================

/**
 * Determine which appeal types are available for an application
 */
const getApplicableAppeals = (application) => {
  const now = new Date();

  // Type 1: Application was rejected
  const canFileType1 = application.status === 'REJECTED';

  // Type 2: Panchanama not done within 14 days
  let canFileType2 = false;
  if ((application.status === 'ACCEPTED' || application.status === 'APPROVED') &&
    !application.panchanamaCompletedDate) {
    const daysSinceSubmission = daysBetween(application.submissionDate, now);
    canFileType2 = daysSinceSubmission > 14;
  }

  // Type 3: Payment not received within 26 days after panchanama
  let canFileType3 = false;
  if (application.panchanamaCompletedDate && !application.paymentReceivedDate) {
    const daysSincePanchanama = daysBetween(application.panchanamaCompletedDate, now);
    canFileType3 = daysSincePanchanama > 26;
  }

  // Type 4: Amount unsatisfactory (after panchanama is done)
  const canFileType4 = !!application.panchanamaCompletedDate;

  return { canFileType1, canFileType2, canFileType3, canFileType4 };
};

/**
 * Check pending reminders for applications
 */
const checkReminders = () => {
  const now = new Date();
  const notifications = [];

  reliefApplications.forEach(app => {
    // Panchanama reminder: 14 days since acceptance
    if ((app.status === 'ACCEPTED' || app.status === 'APPROVED') &&
      !app.panchanamaCompletedDate) {
      const daysSince = daysBetween(app.submissionDate, now);
      if (daysSince >= 14) {
        notifications.push({
          applicationId: app.id,
          type: 'PANCHANAMA_REMINDER',
          title: 'पंचनामा प्रलंबित',
          body: `अर्ज ${app.id} साठी १४ दिवस संपले आहेत. कृपया अपील नोंदवा.`,
          daysPending: daysSince
        });
      }
    }

    // Payment reminder: 26 days after panchanama
    if (app.panchanamaCompletedDate && !app.paymentReceivedDate) {
      const daysSince = daysBetween(app.panchanamaCompletedDate, now);
      if (daysSince >= 26) {
        notifications.push({
          applicationId: app.id,
          type: 'PAYMENT_REMINDER',
          title: 'देयक प्रलंबित',
          body: `अर्ज ${app.id} साठी पंचनामानंतर २६ दिवस संपले आहेत. कृपया अपील नोंदवा.`,
          daysPending: daysSince
        });
      }
    }
  });

  return notifications;
};

/**
 * Get dashboard statistics
 */
const getDashboardStats = () => {
  const totalApps = reliefApplications.length;
  const totalAppeals = reliefAppeals.length;
  const notifications = checkReminders();

  const totalEstimatedLoss = reliefApplications.reduce(
    (sum, app) => sum + (app.totalEstimatedLoss || 0), 0
  );

  return {
    totalApplications: totalApps,
    totalAppeals,
    pendingNotifications: notifications.length,
    notifications: notifications.slice(0, 5),
    statusBreakdown: {
      submitted: reliefApplications.filter(a => a.status === 'SUBMITTED').length,
      underReview: reliefApplications.filter(a => a.status === 'UNDER_REVIEW').length,
      accepted: reliefApplications.filter(a => a.status === 'ACCEPTED').length,
      approved: reliefApplications.filter(a => a.status === 'APPROVED').length,
      rejected: reliefApplications.filter(a => a.status === 'REJECTED').length,
      paymentPending: reliefApplications.filter(a => a.status === 'PAYMENT_PENDING').length,
      completed: reliefApplications.filter(a => a.status === 'COMPLETED').length,
    },
    totalEstimatedLoss,
    recentApplications: reliefApplications
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
  };
};

module.exports = {
  submitReliefApplication,
  getReliefApplication,
  getReliefApplications,
  updateApplicationStatus,
  submitReliefAppeal,
  getAppealsByApplication,
  updateAppealStatus,
  getApplicableAppeals,
  checkReminders,
  getDashboardStats,
  MAHARASHTRA_DISTRICTS,
  APPLICATION_STATUSES,
  APPEAL_TYPES
};
