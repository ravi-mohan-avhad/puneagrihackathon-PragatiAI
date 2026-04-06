import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Stepper, Step, StepLabel,
  Button, Grid, FormControl, InputLabel, Select, MenuItem, TextField,
  Alert, Chip, IconButton, Divider, Paper, useTheme, useMediaQuery, Fade,
  CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Collapse, RadioGroup, Radio, FormControlLabel, FormLabel, Tooltip, Badge,
  List, ListItem, ListItemText, ListItemIcon, InputAdornment, Accordion,
  AccordionSummary, AccordionDetails,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  History as HistoryIcon,
  Gavel as GavelIcon,
  Dashboard as DashboardIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  AccountBalance as BankIcon,
  Agriculture as AgricultureIcon,
  Assignment as AssignmentIcon,
  Timeline as TimelineIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Pets as PetsIcon,
  Thunderstorm as StormIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { designTokens } from '../theme/theme';
import { CropDamageReliefAPI } from '../services/api';
import {
  ReliefApplication,
  ReliefDamageEntry,
  ReliefDamageType,
  ReliefAppeal,
  ReliefAppealType,
  ReliefAppealEligibility,
  ReliefApplicationResponse,
  ReliefConstants,
} from '../types';

// ==========================================
// CONSTANTS (Fallback values - fetched from API)
// ==========================================

const DEFAULT_DISTRICTS = [
  'अहमदनगर', 'अकोला', 'अमरावती', 'औरंगाबाद', 'भंडारा', 'बीड',
  'बुलढाणा', 'चंद्रपूर', 'धुळे', 'गडचिरोली', 'गोंदिया', 'हिंगोली',
  'जळगाव', 'जालना', 'कोल्हापूर', 'लातूर', 'मुंबई शहर', 'मुंबई उपनगर',
  'नागपूर', 'नांदेड', 'नंदुरबार', 'नाशिक', 'उस्मानाबाद', 'पालघर',
  'परभणी', 'पुणे', 'रायगड', 'रत्नागिरी', 'सांगली', 'सातारा',
  'सिंधुदुर्ग', 'सोलापूर', 'ठाणे', 'वर्धा', 'वाशिम', 'यवतमाळ',
];

const DEFAULT_CROP_TYPES = [
  'तांदूळ', 'गहू', 'ज्वारी', 'बाजरी', 'ऊस', 'कापूस', 'सोयाबीन',
  'मका', 'तूर', 'मूग', 'उडीद', 'हरभरा', 'कांदा', 'बटाटा',
  'टोमॅटो', 'मिरची', 'भाजीपाला', 'फळे', 'इतर',
];

const DEFAULT_WILD_ANIMALS = [
  'डुकर', 'माकड', 'निलगाय', 'हत्ती', 'वाघ/बिबट्या', 'अस्वल', 'हरण', 'पक्षी', 'इतर',
];

const DEFAULT_NATURAL_CALAMITIES = [
  'अतिवृष्टी', 'पूर', 'दुष्काळ', 'गारपीट', 'वादळ', 'अतिउष्णता', 'दंव', 'थंडी', 'इतर',
];

const DEFAULT_LAND_TYPES = ['शेतजमीन', 'बागायत जमीन', 'वन जमीन', 'इतर'];
const DEFAULT_AREA_UNITS = ['चौ.मी.', 'गुंठे', 'एकर', 'हेक्टर', 'नग'];
const DEFAULT_QUANTITY_UNITS = ['इंडन', 'किलो', 'क्विंटल'];
const DEFAULT_PRICE_UNITS = ['किलो', 'क्विंटल', 'इंडन'];

const APPEAL_TYPE_LABELS: Record<string, { label: string; marathi: string }> = {
  TYPE1_APPLICATION_REJECTED: { label: 'Application Rejected', marathi: 'अर्ज नामंजूर' },
  TYPE2_PANCHANAMA_NOT_DONE: { label: 'Panchanama Not Done (14 days)', marathi: '१४ दिवसात पंचनामा नाही' },
  TYPE3_PAYMENT_NOT_RECEIVED: { label: 'Payment Not Received (26 days)', marathi: '२६ दिवसात रक्कम नाही' },
  TYPE4_AMOUNT_UNSATISFACTORY: { label: 'Amount Unsatisfactory', marathi: 'नुकसानाची रक्कम असमाधानकारक' },
};

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#9E9E9E',
  SUBMITTED: '#FFA500',
  UNDER_REVIEW: '#2196F3',
  ACCEPTED: '#4CAF50',
  APPROVED: '#388E3C',
  REJECTED: '#F44336',
  PAYMENT_PENDING: '#FF9800',
  COMPLETED: '#9C27B0',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'मसुदा',
  SUBMITTED: 'सबमिट केले',
  UNDER_REVIEW: 'पुनरावलोकनाधीन',
  ACCEPTED: 'स्वीकृत',
  APPROVED: 'मंजूर',
  REJECTED: 'नाकारले',
  PAYMENT_PENDING: 'देयक प्रलंबित',
  COMPLETED: 'पूर्ण',
};

const REJECTION_REASONS = [
  'अपूर्ण माहिती',
  'चुकीचे कागदपत्र',
  'पात्र नाही',
  'वेळ मर्यादा संपली',
  'नुकसानाचा पुरावा नाही',
  'चुकीचा सर्व्हे नंबर',
  'चुकीचे बँक तपशील',
  'डुप्लिकेट अर्ज',
  'इतर',
];

// ==========================================
// STEP DEFINITIONS
// ==========================================

const steps = [
  'अर्जदाराचे तपशील',
  'नुकसान माहिती',
  'जमीन तपशील',
  'चतुःसीमा आणि बँक',
];

// ==========================================
// HELPER: Empty Damage Entry
// ==========================================

const createEmptyDamageEntry = (): ReliefDamageEntry => ({
  cropType: '',
  damageType: 'WILD_ANIMAL',
  damageCause: '',
  damageDate: new Date().toISOString().split('T')[0],
  damageArea: 0,
  damageAreaUnit: 'एकर',
  damageQuantity: 0,
  damageQuantityUnit: 'किलो',
  marketPrice: 0,
  marketPriceUnit: 'किलो',
  estimatedLoss: 0,
});

// ==========================================
// FORMAT CURRENCY
// ==========================================

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const CropDamageReliefPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Tab state: 0 = New Application, 1 = Application History, 2 = Appeals
  const [mainTab, setMainTab] = useState(0);

  // Constants from API
  const [constants, setConstants] = useState<ReliefConstants | null>(null);

  // Derived constants
  const districts = constants?.districts || DEFAULT_DISTRICTS;
  const cropTypes = constants?.cropTypes || DEFAULT_CROP_TYPES;
  const wildAnimals = constants?.wildAnimals || DEFAULT_WILD_ANIMALS;
  const naturalCalamities = constants?.naturalCalamities || DEFAULT_NATURAL_CALAMITIES;
  const landTypes = constants?.landTypes || DEFAULT_LAND_TYPES;
  const areaUnits = constants?.areaUnits || DEFAULT_AREA_UNITS;
  const quantityUnits = constants?.quantityUnits || DEFAULT_QUANTITY_UNITS;
  const priceUnits = constants?.priceUnits || DEFAULT_PRICE_UNITS;

  // ==========================================
  // NEW APPLICATION STATE
  // ==========================================
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submissionResponse, setSubmissionResponse] = useState<ReliefApplicationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<ReliefApplication>({
    applicantName: '',
    address: '',
    taluka: '',
    district: '',
    mobileNumber: '',
    mauja: '',
    surveyNumber: '',
    landType: 'शेतजमीन',
    forestOfficeAddress: '',
    boundaryEast: '',
    boundaryWest: '',
    boundaryNorth: '',
    boundarySouth: '',
    bankAccountNumber: '',
    bankBranchName: '',
    place: '',
    damageEntries: [createEmptyDamageEntry()],
  });

  // ==========================================
  // HISTORY STATE
  // ==========================================
  const [applications, setApplications] = useState<ReliefApplication[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState<ReliefApplication | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // ==========================================
  // APPEAL STATE
  // ==========================================
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [appealTargetApp, setAppealTargetApp] = useState<ReliefApplication | null>(null);
  const [appealEligibility, setAppealEligibility] = useState<ReliefAppealEligibility | null>(null);
  const [appealForm, setAppealForm] = useState<Partial<ReliefAppeal>>({
    applicationId: '',
    appealType: 'TYPE1_APPLICATION_REJECTED',
    appealLevel: 1,
    reason: '',
    additionalRemarks: '',
    rejectionReason: '',
  });
  const [appealLoading, setAppealLoading] = useState(false);

  // ==========================================
  // FETCH CONSTANTS
  // ==========================================

  useEffect(() => {
    CropDamageReliefAPI.getConstants().then(res => {
      if (res.success && res.data) setConstants(res.data);
    }).catch(() => { /* use defaults */ });
  }, []);

  // ==========================================
  // FORM UPDATE HELPERS
  // ==========================================

  const updateFormData = (updates: Partial<ReliefApplication>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setError(null);
  };

  const updateDamageEntry = (index: number, updates: Partial<ReliefDamageEntry>) => {
    setFormData(prev => {
      const entries = [...prev.damageEntries];
      const entry = { ...entries[index], ...updates };
      // Auto-calculate estimated loss
      if (entry.damageArea && entry.marketPrice) {
        entry.estimatedLoss = entry.damageArea * entry.marketPrice;
      }
      entries[index] = entry;
      return { ...prev, damageEntries: entries };
    });
  };

  const addDamageEntry = () => {
    setFormData(prev => ({
      ...prev,
      damageEntries: [...prev.damageEntries, createEmptyDamageEntry()],
    }));
  };

  const removeDamageEntry = (index: number) => {
    if (formData.damageEntries.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      damageEntries: prev.damageEntries.filter((_, i) => i !== index),
    }));
  };

  const totalEstimatedLoss = formData.damageEntries.reduce(
    (sum, entry) => sum + (entry.estimatedLoss || 0), 0
  );

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    switch (step) {
      case 0:
        if (!formData.applicantName || formData.applicantName.trim().length < 2)
          errors.applicantName = 'नाव किमान 2 अक्षरांचे असावे';
        if (!formData.address?.trim()) errors.address = 'पत्ता आवश्यक आहे';
        if (!formData.taluka?.trim()) errors.taluka = 'तालुका आवश्यक आहे';
        if (!formData.district) errors.district = 'जिल्हा आवश्यक आहे';
        if (!formData.mobileNumber || !/^[6-9]\d{9}$/.test(formData.mobileNumber))
          errors.mobileNumber = 'मोबाईल नंबर 10 अंकी असावा (6-9 ने सुरू)';
        break;

      case 1:
        formData.damageEntries.forEach((entry, i) => {
          if (!entry.cropType) errors[`crop_${i}`] = 'पीक प्रकार आवश्यक आहे';
          if (!entry.damageCause) errors[`cause_${i}`] = 'नुकसान कारण आवश्यक आहे';
          if (!entry.damageArea || entry.damageArea <= 0)
            errors[`area_${i}`] = 'नुकसान क्षेत्र आवश्यक आहे';
          if (!entry.marketPrice || entry.marketPrice <= 0)
            errors[`price_${i}`] = 'बाजार किंमत आवश्यक आहे';
        });
        break;

      case 2:
        if (!formData.mauja?.trim()) errors.mauja = 'गाव/मौजे आवश्यक आहे';
        if (!formData.surveyNumber || formData.surveyNumber.trim().length < 2)
          errors.surveyNumber = 'सर्व्हे नंबर किमान 2 अक्षरांचा असावा';
        break;

      case 3:
        if (!formData.boundaryEast?.trim()) errors.boundaryEast = 'पूर्व सीमा आवश्यक';
        if (!formData.boundaryWest?.trim()) errors.boundaryWest = 'पश्चिम सीमा आवश्यक';
        if (!formData.boundaryNorth?.trim()) errors.boundaryNorth = 'उत्तर सीमा आवश्यक';
        if (!formData.boundarySouth?.trim()) errors.boundarySouth = 'दक्षिण सीमा आवश्यक';
        if (!formData.bankAccountNumber || !/^\d{9,18}$/.test(formData.bankAccountNumber))
          errors.bankAccountNumber = 'बँक खाते क्रमांक 9-18 अंकी असावा';
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) setActiveStep(prev => prev + 1);
  };
  const handleBack = () => setActiveStep(prev => prev - 1);

  // ==========================================
  // SUBMIT APPLICATION
  // ==========================================

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;
    setLoading(true);
    setError(null);

    try {
      const response = await CropDamageReliefAPI.submitApplication(formData);
      setSubmissionResponse(response);
      setSubmissionSuccess(true);
    } catch (err: any) {
      setError(err.message || 'अर्ज सबमिट करण्यात अयशस्वी');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setActiveStep(0);
    setSubmissionSuccess(false);
    setSubmissionResponse(null);
    setError(null);
    setValidationErrors({});
    setFormData({
      applicantName: '',
      address: '',
      taluka: '',
      district: '',
      mobileNumber: '',
      mauja: '',
      surveyNumber: '',
      landType: 'शेतजमीन',
      forestOfficeAddress: '',
      boundaryEast: '',
      boundaryWest: '',
      boundaryNorth: '',
      boundarySouth: '',
      bankAccountNumber: '',
      bankBranchName: '',
      place: '',
      damageEntries: [createEmptyDamageEntry()],
    });
  };

  // ==========================================
  // FETCH HISTORY
  // ==========================================

  const fetchApplications = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const filters: Record<string, string> = {};
      if (searchQuery) filters.search = searchQuery;
      if (statusFilter) filters.status = statusFilter;
      const response = await CropDamageReliefAPI.getApplications(filters, 1, 50);
      if (response.success && response.data) {
        setApplications(response.data.applications);
      }
    } catch {
      // silently fail
    } finally {
      setHistoryLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    if (mainTab === 1) fetchApplications();
  }, [mainTab, fetchApplications]);

  // ==========================================
  // APPEAL HANDLERS
  // ==========================================

  const openAppealDialog = async (app: ReliefApplication) => {
    setAppealTargetApp(app);
    setAppealForm({
      applicationId: app.id || '',
      appealType: 'TYPE1_APPLICATION_REJECTED',
      appealLevel: 1,
      reason: '',
      additionalRemarks: '',
      rejectionReason: '',
    });

    // Fetch eligibility
    if (app.id) {
      try {
        const res = await CropDamageReliefAPI.getEligibleAppeals(app.id);
        if (res.success && res.data) setAppealEligibility(res.data);
      } catch {
        setAppealEligibility(null);
      }
    }
    setAppealDialogOpen(true);
  };

  const handleSubmitAppeal = async () => {
    if (!appealForm.reason?.trim()) {
      setError('अपीलचे कारण आवश्यक आहे');
      return;
    }
    setAppealLoading(true);
    try {
      await CropDamageReliefAPI.submitAppeal(appealForm as ReliefAppeal);
      setAppealDialogOpen(false);
      setError(null);
      fetchApplications();
    } catch (err: any) {
      setError(err.message || 'अपील सबमिट करण्यात अयशस्वी');
    } finally {
      setAppealLoading(false);
    }
  };

  // ==========================================
  // RENDER: SUCCESS SCREEN
  // ==========================================

  if (submissionSuccess && submissionResponse?.success) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Fade in>
          <Card sx={{ textAlign: 'center', p: 4 }}>
            <CheckCircleIcon sx={{ fontSize: 80, color: designTokens.colors.primary[500], mb: 2 }} />
            <Typography variant="h4" gutterBottom color="primary" fontWeight="bold">
              अर्ज यशस्वीरित्या सबमिट केला!
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              अर्ज क्रमांक: <strong>{submissionResponse.data?.applicationId}</strong>
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              एकूण अंदाजे नुकसान: <strong>{formatCurrency(submissionResponse.data?.totalEstimatedLoss || 0)}</strong>
            </Typography>

            <Alert severity="success" sx={{ mb: 2, textAlign: 'left' }}>
              तुमचा अर्ज <strong>{submissionResponse.data?.estimatedProcessingTime}</strong> मध्ये प्रक्रिया केला जाईल.
            </Alert>

            <Paper sx={{ p: 2, mb: 3, textAlign: 'left' }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                पुढील पावले:
              </Typography>
              <List dense>
                {submissionResponse.data?.nextSteps?.map((step, i) => (
                  <ListItem key={i}>
                    <ListItemIcon><CheckCircleIcon color="primary" fontSize="small" /></ListItemIcon>
                    <ListItemText primary={step} />
                  </ListItem>
                ))}
              </List>
            </Paper>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button variant="contained" onClick={() => navigate('/')} startIcon={<ArrowBackIcon />}>
                मुख्य पृष्ठ
              </Button>
              <Button variant="outlined" onClick={() => { resetForm(); setMainTab(1); }} startIcon={<HistoryIcon />}>
                अर्ज इतिहास पहा
              </Button>
              <Button variant="outlined" onClick={resetForm} startIcon={<AddIcon />}>
                नवीन अर्ज करा
              </Button>
            </Box>
          </Card>
        </Fade>
      </Container>
    );
  }

  // ==========================================
  // RENDER: STEP 0 - APPLICANT DETAILS
  // ==========================================

  const renderStep0 = () => (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <PersonIcon color="primary" /> अर्जदाराचे तपशील
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="अर्जदाराचे नाव *" value={formData.applicantName}
            onChange={(e) => updateFormData({ applicantName: e.target.value })}
            error={!!validationErrors.applicantName} helperText={validationErrors.applicantName}
            placeholder="पूर्ण नाव लिहा"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="मोबाईल नंबर *" value={formData.mobileNumber}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 10);
              updateFormData({ mobileNumber: val });
            }}
            error={!!validationErrors.mobileNumber} helperText={validationErrors.mobileNumber}
            placeholder="10 अंकी मोबाईल नंबर"
            InputProps={{ startAdornment: <InputAdornment position="start">+91</InputAdornment> }}
          />
        </Grid>
        <Grid size={12}>
          <TextField
            fullWidth multiline rows={2} label="पत्ता *" value={formData.address}
            onChange={(e) => updateFormData({ address: e.target.value })}
            error={!!validationErrors.address} helperText={validationErrors.address}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="तालुका *" value={formData.taluka}
            onChange={(e) => updateFormData({ taluka: e.target.value })}
            error={!!validationErrors.taluka} helperText={validationErrors.taluka}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth error={!!validationErrors.district}>
            <InputLabel>जिल्हा *</InputLabel>
            <Select value={formData.district} label="जिल्हा *"
              onChange={(e) => updateFormData({ district: e.target.value, place: e.target.value })}>
              {districts.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </Select>
            {validationErrors.district && (
              <Typography variant="caption" color="error">{validationErrors.district}</Typography>
            )}
          </FormControl>
        </Grid>
      </Grid>
    </Box>
  );

  // ==========================================
  // RENDER: STEP 1 - DAMAGE ENTRIES
  // ==========================================

  const renderStep1 = () => (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AgricultureIcon color="primary" /> नुकसान माहिती
        </Typography>
        <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={addDamageEntry}>
          नवीन नोंद
        </Button>
      </Box>

      {formData.damageEntries.map((entry, index) => (
        <Accordion key={index} defaultExpanded sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
              <Chip
                label={`नोंद ${index + 1}`}
                size="small"
                color={entry.damageType === 'WILD_ANIMAL' ? 'warning' : 'info'}
                icon={entry.damageType === 'WILD_ANIMAL' ? <PetsIcon /> : <StormIcon />}
              />
              <Typography variant="body2" sx={{ flex: 1 }}>
                {entry.cropType || 'पीक निवडा'} — {entry.damageCause || 'कारण निवडा'}
              </Typography>
              {entry.estimatedLoss > 0 && (
                <Chip label={formatCurrency(entry.estimatedLoss)} size="small" color="error" variant="outlined" />
              )}
              {formData.damageEntries.length > 1 && (
                <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); removeDamageEntry(index); }}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              {/* Crop Type */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small" error={!!validationErrors[`crop_${index}`]}>
                  <InputLabel>पीक प्रकार *</InputLabel>
                  <Select value={entry.cropType} label="पीक प्रकार *"
                    onChange={(e) => updateDamageEntry(index, { cropType: e.target.value })}>
                    {cropTypes.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Damage Type */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">नुकसान प्रकार</FormLabel>
                  <RadioGroup row value={entry.damageType}
                    onChange={(e) => updateDamageEntry(index, {
                      damageType: e.target.value as ReliefDamageType,
                      damageCause: ''
                    })}>
                    <FormControlLabel value="WILD_ANIMAL" control={<Radio size="small" />}
                      label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><PetsIcon fontSize="small" /> वन्य प्राणी</Box>} />
                    <FormControlLabel value="NATURAL_CALAMITY" control={<Radio size="small" />}
                      label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><StormIcon fontSize="small" /> नैसर्गिक आपत्ती</Box>} />
                  </RadioGroup>
                </FormControl>
              </Grid>

              {/* Damage Cause */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth size="small" error={!!validationErrors[`cause_${index}`]}>
                  <InputLabel>नुकसान कारण *</InputLabel>
                  <Select value={entry.damageCause} label="नुकसान कारण *"
                    onChange={(e) => updateDamageEntry(index, { damageCause: e.target.value })}>
                    {(entry.damageType === 'WILD_ANIMAL' ? wildAnimals : naturalCalamities).map(c => (
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Damage Date */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth size="small" type="date" label="नुकसानीची तारीख"
                  value={entry.damageDate} InputLabelProps={{ shrink: true }}
                  onChange={(e) => updateDamageEntry(index, { damageDate: e.target.value })}
                />
              </Grid>

              {/* Damage Area */}
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                  fullWidth size="small" type="number" label="नुकसान क्षेत्र *"
                  value={entry.damageArea || ''} error={!!validationErrors[`area_${index}`]}
                  onChange={(e) => updateDamageEntry(index, { damageArea: parseFloat(e.target.value) || 0 })}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>एकक</InputLabel>
                  <Select value={entry.damageAreaUnit} label="एकक"
                    onChange={(e) => updateDamageEntry(index, { damageAreaUnit: e.target.value })}>
                    {areaUnits.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Damage Quantity */}
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                  fullWidth size="small" type="number" label="नुकसान संख्या"
                  value={entry.damageQuantity || ''}
                  onChange={(e) => updateDamageEntry(index, { damageQuantity: parseFloat(e.target.value) || 0 })}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>एकक</InputLabel>
                  <Select value={entry.damageQuantityUnit} label="एकक"
                    onChange={(e) => updateDamageEntry(index, { damageQuantityUnit: e.target.value })}>
                    {quantityUnits.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Market Price */}
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                  fullWidth size="small" type="number" label="बाजार किंमत (₹) *"
                  value={entry.marketPrice || ''} error={!!validationErrors[`price_${index}`]}
                  onChange={(e) => updateDamageEntry(index, { marketPrice: parseFloat(e.target.value) || 0 })}
                  inputProps={{ min: 0, step: 1 }}
                  InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>प्रति</InputLabel>
                  <Select value={entry.marketPriceUnit} label="प्रति"
                    onChange={(e) => updateDamageEntry(index, { marketPriceUnit: e.target.value })}>
                    {priceUnits.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>

              {/* Estimated Loss (auto-calculated) */}
              <Grid size={12}>
                <Alert severity="info" icon={<AssignmentIcon />}>
                  अंदाजे नुकसान: <strong>{formatCurrency(entry.estimatedLoss)}</strong>
                  <Typography variant="caption" display="block">
                    (क्षेत्र × बाजार किंमत = {entry.damageArea} × ₹{entry.marketPrice})
                  </Typography>
                </Alert>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Total Loss */}
      <Alert severity="warning" sx={{ mt: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          एकूण अंदाजे नुकसान: {formatCurrency(totalEstimatedLoss)}
        </Typography>
        <Typography variant="caption">
          ({formData.damageEntries.length} नुकसान नोंदी)
        </Typography>
      </Alert>
    </Box>
  );

  // ==========================================
  // RENDER: STEP 2 - LAND DETAILS
  // ==========================================

  const renderStep2 = () => (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocationIcon color="primary" /> जमीन तपशील
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="गाव / मौजे *" value={formData.mauja}
            onChange={(e) => updateFormData({ mauja: e.target.value })}
            error={!!validationErrors.mauja} helperText={validationErrors.mauja}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="सर्व्हे नंबर *" value={formData.surveyNumber}
            onChange={(e) => updateFormData({ surveyNumber: e.target.value })}
            error={!!validationErrors.surveyNumber} helperText={validationErrors.surveyNumber}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControl fullWidth>
            <InputLabel>जमीन प्रकार</InputLabel>
            <Select value={formData.landType} label="जमीन प्रकार"
              onChange={(e) => updateFormData({ landType: e.target.value })}>
              {landTypes.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="वन विभाग पत्ता (ऐच्छिक)" value={formData.forestOfficeAddress}
            onChange={(e) => updateFormData({ forestOfficeAddress: e.target.value })}
          />
        </Grid>
      </Grid>
    </Box>
  );

  // ==========================================
  // RENDER: STEP 3 - BOUNDARIES & BANK
  // ==========================================

  const renderStep3 = () => (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocationIcon color="primary" /> शेताची चतुःसीमा
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="पूर्व सीमा *" value={formData.boundaryEast}
            onChange={(e) => updateFormData({ boundaryEast: e.target.value })}
            error={!!validationErrors.boundaryEast} helperText={validationErrors.boundaryEast}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="पश्चिम सीमा *" value={formData.boundaryWest}
            onChange={(e) => updateFormData({ boundaryWest: e.target.value })}
            error={!!validationErrors.boundaryWest} helperText={validationErrors.boundaryWest}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="उत्तर सीमा *" value={formData.boundaryNorth}
            onChange={(e) => updateFormData({ boundaryNorth: e.target.value })}
            error={!!validationErrors.boundaryNorth} helperText={validationErrors.boundaryNorth}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="दक्षिण सीमा *" value={formData.boundarySouth}
            onChange={(e) => updateFormData({ boundarySouth: e.target.value })}
            error={!!validationErrors.boundarySouth} helperText={validationErrors.boundarySouth}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <BankIcon color="primary" /> बँक तपशील
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="बँक खाते क्रमांक *" value={formData.bankAccountNumber}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 18);
              updateFormData({ bankAccountNumber: val });
            }}
            error={!!validationErrors.bankAccountNumber}
            helperText={validationErrors.bankAccountNumber || '9-18 अंकी खाते क्रमांक'}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            fullWidth label="बँक शाखा नाव (ऐच्छिक)" value={formData.bankBranchName}
            onChange={(e) => updateFormData({ bankBranchName: e.target.value })}
          />
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* Review Summary */}
      <Typography variant="h6" gutterBottom color="primary">
        अर्ज सारांश
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="body2"><strong>नाव:</strong> {formData.applicantName}</Typography>
            <Typography variant="body2"><strong>मोबाईल:</strong> {formData.mobileNumber}</Typography>
            <Typography variant="body2"><strong>तालुका:</strong> {formData.taluka}</Typography>
            <Typography variant="body2"><strong>जिल्हा:</strong> {formData.district}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="body2"><strong>गाव:</strong> {formData.mauja}</Typography>
            <Typography variant="body2"><strong>सर्व्हे नं:</strong> {formData.surveyNumber}</Typography>
            <Typography variant="body2"><strong>नुकसान नोंदी:</strong> {formData.damageEntries.length}</Typography>
            <Typography variant="body2" color="error"><strong>एकूण नुकसान:</strong> {formatCurrency(totalEstimatedLoss)}</Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 0: return renderStep0();
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      default: return null;
    }
  };

  // ==========================================
  // RENDER: APPLICATION HISTORY TAB
  // ==========================================

  const renderHistory = () => (
    <Box>
      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="शोधा (नाव, अर्ज क्रमांक, मोबाईल)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          sx={{ flex: 1, minWidth: 200 }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>स्थिती</InputLabel>
          <Select value={statusFilter} label="स्थिती"
            onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">सर्व</MenuItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <MenuItem key={k} value={k}>{v}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="outlined" size="small" startIcon={<RefreshIcon />} onClick={fetchApplications}>
          रिफ्रेश
        </Button>
      </Box>

      {historyLoading ? (
        <Box sx={{ textAlign: 'center', py: 4 }}><CircularProgress /></Box>
      ) : applications.length === 0 ? (
        <Alert severity="info">
          अर्ज सापडले नाहीत. नवीन अर्ज करण्यासाठी "नवीन अर्ज" टॅबवर जा.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: designTokens.colors.primary[50] }}>
                <TableCell><strong>अर्ज क्रमांक</strong></TableCell>
                <TableCell><strong>अर्जदार</strong></TableCell>
                <TableCell><strong>जिल्हा</strong></TableCell>
                <TableCell><strong>नुकसान</strong></TableCell>
                <TableCell><strong>स्थिती</strong></TableCell>
                <TableCell><strong>तारीख</strong></TableCell>
                <TableCell><strong>कृती</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id} hover sx={{ cursor: 'pointer' }}
                  onClick={() => { setSelectedApp(app); setDetailsOpen(true); }}>
                  <TableCell><Typography variant="body2" fontWeight="bold">{app.id}</Typography></TableCell>
                  <TableCell>{app.applicantName}</TableCell>
                  <TableCell>{app.district}</TableCell>
                  <TableCell>{formatCurrency(app.totalEstimatedLoss || 0)}</TableCell>
                  <TableCell>
                    <Chip
                      label={STATUS_LABELS[app.status || 'SUBMITTED'] || app.status}
                      size="small"
                      sx={{
                        backgroundColor: STATUS_COLORS[app.status || 'SUBMITTED'] || '#9E9E9E',
                        color: '#fff',
                        fontWeight: 'bold',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {app.submissionDate
                      ? new Date(app.submissionDate).toLocaleDateString('en-IN')
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="तपशील पहा">
                        <IconButton size="small" onClick={(e) => {
                          e.stopPropagation();
                          setSelectedApp(app);
                          setDetailsOpen(true);
                        }}>
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {(app.status === 'REJECTED' || app.status === 'ACCEPTED' || app.status === 'APPROVED' || app.status === 'PAYMENT_PENDING') && (
                        <Tooltip title="अपील करा">
                          <IconButton size="small" color="warning" onClick={(e) => {
                            e.stopPropagation();
                            openAppealDialog(app);
                          }}>
                            <GavelIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );

  // ==========================================
  // RENDER: APPLICATION DETAILS DIALOG
  // ==========================================

  const renderDetailsDialog = () => {
    if (!selectedApp) return null;
    const app = selectedApp;

    return (
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AssignmentIcon color="primary" />
            <Typography variant="h6">अर्ज तपशील — {app.id}</Typography>
          </Box>
          <IconButton onClick={() => setDetailsOpen(false)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {/* Status */}
          <Box sx={{ mb: 3 }}>
            <Chip
              label={STATUS_LABELS[app.status || 'SUBMITTED'] || app.status}
              sx={{
                backgroundColor: STATUS_COLORS[app.status || 'SUBMITTED'] || '#9E9E9E',
                color: '#fff', fontWeight: 'bold', fontSize: '0.9rem', px: 1
              }}
            />
            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
              सबमिट: {app.submissionDate ? new Date(app.submissionDate).toLocaleDateString('mr-IN') : '-'}
            </Typography>
          </Box>

          {/* Personal Info */}
          <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
            अर्जदार माहिती
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            <Grid size={6}><Typography variant="body2"><strong>नाव:</strong> {app.applicantName}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>मोबाईल:</strong> {app.mobileNumber}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>तालुका:</strong> {app.taluka}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>जिल्हा:</strong> {app.district}</Typography></Grid>
            <Grid size={12}><Typography variant="body2"><strong>पत्ता:</strong> {app.address}</Typography></Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Damage Entries Table */}
          <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
            नुकसान नोंदी ({app.damageEntries?.length || 0})
          </Typography>
          {app.damageEntries && app.damageEntries.length > 0 && (
            <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>पीक</TableCell>
                    <TableCell>प्रकार</TableCell>
                    <TableCell>कारण</TableCell>
                    <TableCell>क्षेत्र</TableCell>
                    <TableCell>बाजार किंमत</TableCell>
                    <TableCell>अंदाजे नुकसान</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {app.damageEntries.map((entry, i) => (
                    <TableRow key={i}>
                      <TableCell>{entry.cropType}</TableCell>
                      <TableCell>
                        <Chip size="small"
                          label={entry.damageType === 'WILD_ANIMAL' ? 'वन्य प्राणी' : 'नैसर्गिक'}
                          color={entry.damageType === 'WILD_ANIMAL' ? 'warning' : 'info'}
                        />
                      </TableCell>
                      <TableCell>{entry.damageCause}</TableCell>
                      <TableCell>{entry.damageArea} {entry.damageAreaUnit}</TableCell>
                      <TableCell>₹{entry.marketPrice}/{entry.marketPriceUnit}</TableCell>
                      <TableCell><strong>{formatCurrency(entry.estimatedLoss)}</strong></TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ backgroundColor: '#fff3e0' }}>
                    <TableCell colSpan={5}><strong>एकूण नुकसान</strong></TableCell>
                    <TableCell><strong>{formatCurrency(app.totalEstimatedLoss || 0)}</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Land & Boundaries */}
          <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
            जमीन व चतुःसीमा
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            <Grid size={6}><Typography variant="body2"><strong>गाव/मौजे:</strong> {app.mauja}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>सर्व्हे नं:</strong> {app.surveyNumber}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>जमीन प्रकार:</strong> {app.landType}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>पूर्व:</strong> {app.boundaryEast}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>पश्चिम:</strong> {app.boundaryWest}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>उत्तर:</strong> {app.boundaryNorth}</Typography></Grid>
            <Grid size={6}><Typography variant="body2"><strong>दक्षिण:</strong> {app.boundarySouth}</Typography></Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Bank Details */}
          <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
            बँक तपशील
          </Typography>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            <Grid size={6}><Typography variant="body2"><strong>खाते क्रमांक:</strong> {app.bankAccountNumber}</Typography></Grid>
            {app.bankBranchName && (
              <Grid size={6}><Typography variant="body2"><strong>शाखा:</strong> {app.bankBranchName}</Typography></Grid>
            )}
          </Grid>

          {/* Appeals */}
          {app.appeals && app.appeals.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
                अपीलस् ({app.appeals.length})
              </Typography>
              {app.appeals.map((appeal, i) => (
                <Paper key={i} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size="small" label={appeal.id} />
                    <Chip size="small" color="info"
                      label={APPEAL_TYPE_LABELS[appeal.appealType]?.marathi || appeal.appealType} />
                    <Chip size="small"
                      label={`स्तर ${appeal.appealLevel}`}
                      variant="outlined" />
                    <Chip size="small" color={appeal.status === 'SUBMITTED' ? 'warning' : 'default'}
                      label={appeal.status} />
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1 }}>{appeal.reason}</Typography>
                </Paper>
              ))}
            </>
          )}

          {/* Status History */}
          {app.statusHistory && app.statusHistory.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
                स्थिती इतिहास
              </Typography>
              {app.statusHistory.map((entry, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <TimelineIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {entry.fromStatus ? `${STATUS_LABELS[entry.fromStatus] || entry.fromStatus} → ` : ''}
                    <strong>{STATUS_LABELS[entry.toStatus] || entry.toStatus}</strong>
                    {' — '}
                    {new Date(entry.changedAt).toLocaleDateString('en-IN')}
                    {entry.reason ? ` (${entry.reason})` : ''}
                  </Typography>
                </Box>
              ))}
            </>
          )}
        </DialogContent>
        <DialogActions>
          {(app.status === 'REJECTED' || app.status === 'ACCEPTED' || app.status === 'APPROVED') && (
            <Button variant="contained" color="warning" startIcon={<GavelIcon />}
              onClick={() => { setDetailsOpen(false); openAppealDialog(app); }}>
              अपील करा
            </Button>
          )}
          <Button onClick={() => setDetailsOpen(false)}>बंद करा</Button>
        </DialogActions>
      </Dialog>
    );
  };

  // ==========================================
  // RENDER: APPEAL DIALOG
  // ==========================================

  const renderAppealDialog = () => (
    <Dialog open={appealDialogOpen} onClose={() => setAppealDialogOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <GavelIcon color="warning" />
        अपील नोंदवा — {appealTargetApp?.id}
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <Grid container spacing={2}>
          {/* Appeal Type */}
          <Grid size={12}>
            <FormControl fullWidth>
              <InputLabel>अपील प्रकार</InputLabel>
              <Select
                value={appealForm.appealType}
                label="अपील प्रकार"
                onChange={(e) => setAppealForm(prev => ({ ...prev, appealType: e.target.value as ReliefAppealType }))}
              >
                {Object.entries(APPEAL_TYPE_LABELS).map(([key, val]) => {
                  const eligKey = `canFile${key.replace('TYPE', 'Type')}` as keyof ReliefAppealEligibility;
                  const eligible = !appealEligibility || appealEligibility[eligKey];
                  return (
                    <MenuItem key={key} value={key} disabled={!eligible}>
                      {val.marathi}
                      {!eligible && ' (पात्र नाही)'}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Grid>

          {/* Appeal Level */}
          <Grid size={12}>
            <FormControl component="fieldset">
              <FormLabel>अपील स्तर</FormLabel>
              <RadioGroup row value={appealForm.appealLevel}
                onChange={(e) => setAppealForm(prev => ({ ...prev, appealLevel: parseInt(e.target.value) }))}>
                <FormControlLabel value={1} control={<Radio />} label="प्रथम अपील" />
                <FormControlLabel value={2} control={<Radio />} label="द्वितीय अपील" />
              </RadioGroup>
            </FormControl>
          </Grid>

          {/* Rejection Reason (for Type 1) */}
          {appealForm.appealType === 'TYPE1_APPLICATION_REJECTED' && (
            <Grid size={12}>
              <FormControl fullWidth>
                <InputLabel>नामंजुरीचे कारण</InputLabel>
                <Select value={appealForm.rejectionReason || ''} label="नामंजुरीचे कारण"
                  onChange={(e) => setAppealForm(prev => ({ ...prev, rejectionReason: e.target.value }))}>
                  {REJECTION_REASONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* Reason */}
          <Grid size={12}>
            <TextField
              fullWidth multiline rows={3} label="अपीलचे कारण *"
              value={appealForm.reason}
              onChange={(e) => setAppealForm(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="अपीलचे तपशीलवार कारण लिहा..."
            />
          </Grid>

          {/* Additional Remarks */}
          <Grid size={12}>
            <TextField
              fullWidth multiline rows={2} label="अतिरिक्त टिप्पणी (ऐच्छिक)"
              value={appealForm.additionalRemarks}
              onChange={(e) => setAppealForm(prev => ({ ...prev, additionalRemarks: e.target.value }))}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setAppealDialogOpen(false)}>रद्द करा</Button>
        <Button variant="contained" color="warning" onClick={handleSubmitAppeal}
          disabled={appealLoading} startIcon={appealLoading ? <CircularProgress size={18} /> : <SendIcon />}>
          {appealLoading ? 'सबमिट करत आहे...' : 'अपील सबमिट करा'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <Box sx={{
      minHeight: '100vh',
      background: `linear-gradient(145deg,
        #ffffff 0%,
        ${designTokens.colors.primary[50]} 40%,
        ${designTokens.colors.earth[50]} 70%,
        #f8fffe 100%)`,
    }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Fade in>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
              <IconButton onClick={() => navigate('/')} sx={{ mr: 1 }}>
                <ArrowBackIcon />
              </IconButton>
              <GavelIcon sx={{ fontSize: 36, color: designTokens.colors.primary[600], mr: 1 }} />
              <Typography variant="h4" fontWeight="bold" color="primary">
                पीक नुकसान भरपाई
              </Typography>
            </Box>
            <Typography variant="subtitle1" color="text.secondary">
              Crop Damage Relief — वन्य प्राणी व नैसर्गिक आपत्ती नुकसान भरपाई अर्ज
            </Typography>
          </Box>
        </Fade>

        {/* Error Alert */}
        {error && mainTab === 0 && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>{error}</Alert>
        )}

        {/* Tabs */}
        <Card sx={{ mb: 3 }}>
          <Tabs value={mainTab} onChange={(_, v) => setMainTab(v)}
            variant={isMobile ? 'fullWidth' : 'standard'}
            sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tab icon={<AddIcon />} label="नवीन अर्ज" iconPosition="start" />
            <Tab icon={<HistoryIcon />} label="अर्ज इतिहास" iconPosition="start" />
          </Tabs>
        </Card>

        {/* Tab Content */}
        {mainTab === 0 && (
          <Card>
            <CardContent>
              {/* Stepper */}
              <Stepper activeStep={activeStep} orientation={isMobile ? 'vertical' : 'horizontal'} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}><StepLabel>{label}</StepLabel></Step>
                ))}
              </Stepper>

              {/* Step Content */}
              {renderStepContent()}

              {/* Navigation */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, pt: 2, borderTop: '1px solid #eee' }}>
                <Button onClick={handleBack} disabled={activeStep === 0} startIcon={<ArrowBackIcon />}>
                  मागे
                </Button>
                {activeStep === steps.length - 1 ? (
                  <Button variant="contained" onClick={handleSubmit} disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />} size="large">
                    {loading ? 'सबमिट करत आहे...' : 'अर्ज सबमिट करा'}
                  </Button>
                ) : (
                  <Button variant="contained" onClick={handleNext}>
                    पुढे
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        )}

        {mainTab === 1 && (
          <Card>
            <CardContent>{renderHistory()}</CardContent>
          </Card>
        )}

        {/* Dialogs */}
        {renderDetailsDialog()}
        {renderAppealDialog()}
      </Container>
    </Box>
  );
};

export default CropDamageReliefPage;
