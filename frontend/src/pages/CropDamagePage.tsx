import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  FormControlLabel,
  Checkbox,
  Alert,
  Chip,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  useTheme,
  useMediaQuery,
  Fade,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormGroup,
} from '@mui/material';
import {
  BugReport as BugReportIcon,
  LocationOn as LocationIcon,
  PhotoCamera as PhotoIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  CloudUpload as CloudUploadIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  Agriculture as AgricultureIcon,
  WaterDrop as WaterDropIcon,
  Terrain as TerrainIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { CropDamageReport, Location, CropDamageResponse } from '../types';
import { designTokens } from '../theme/theme';
import { CropCalendarAPI } from '../services/api';

// Step definitions
const steps = [
  'Basic Information',
  'Damage Details',
  'Farm Information',
  'Contact & Assistance',
  'Review & Submit'
];

// Damage type options with descriptions
const damageTypes = [
  { value: 'pest_attack', label: 'Pest Attack', icon: '🐛', description: 'Insect damage, larvae infestation' },
  { value: 'disease', label: 'Plant Disease', icon: '🦠', description: 'Fungal, bacterial, or viral infections' },
  { value: 'weather_damage', label: 'Weather Damage', icon: '🌪️', description: 'Storm, hail, cyclone, excessive rain' },
  { value: 'drought', label: 'Drought Stress', icon: '☀️', description: 'Water scarcity, heat stress' },
  { value: 'water_logging', label: 'Water Logging', icon: '🌊', description: 'Excessive water, flooding' },
  { value: 'fire', label: 'Fire Damage', icon: '🔥', description: 'Crop fire, stubble burning' },
  { value: 'animal_damage', label: 'Animal Damage', icon: '🐗', description: 'Wild animals, stray cattle' },
  { value: 'equipment_damage', label: 'Equipment Damage', icon: '🚜', description: 'Machinery malfunction impact' },
  { value: 'soil_degradation', label: 'Soil Issues', icon: '🏔️', description: 'Salinity, erosion, nutrient deficiency' },
  { value: 'other', label: 'Other', icon: '❓', description: 'Other types of crop damage' },
];

// Severity levels with visual indicators
const severityLevels = [
  { value: 'low', label: 'Low (0-25%)', color: '#4caf50', description: 'Minor damage, crop can recover' },
  { value: 'medium', label: 'Medium (25-50%)', color: '#ff9800', description: 'Moderate damage, yield affected' },
  { value: 'high', label: 'High (50-75%)', color: '#f44336', description: 'Severe damage, significant loss' },
  { value: 'critical', label: 'Critical (75-100%)', color: '#d32f2f', description: 'Total or near-total crop loss' },
];

// Common symptoms for different damage types
const symptomsByDamageType: Record<string, string[]> = {
  pest_attack: ['Holes in leaves', 'Chewed stems', 'Wilting plants', 'Visible insects', 'Egg masses', 'Larval damage'],
  disease: ['Yellowing leaves', 'Brown spots', 'Wilting', 'Fungal growth', 'Leaf curl', 'Stunted growth'],
  weather_damage: ['Broken stems', 'Lodged crops', 'Torn leaves', 'Root exposure', 'Standing water', 'Wind burn'],
  drought: ['Leaf curling', 'Yellowing', 'Stunted growth', 'Cracked soil', 'Early maturity', 'Reduced plant size'],
  water_logging: ['Root rot', 'Yellowing', 'Fungal infections', 'Standing water', 'Soft stems', 'Foul smell'],
  fire: ['Charred plants', 'Smoke damage', 'Burned leaves', 'Ash deposits', 'Heat stress', 'Complete burning'],
  animal_damage: ['Trampled crops', 'Eaten plants', 'Broken stems', 'Footprints', 'Uprooted plants', 'Grazing marks'],
  equipment_damage: ['Crushed plants', 'Tire marks', 'Broken stems', 'Soil compaction', 'Oil spills', 'Mechanical cuts'],
  soil_degradation: ['Stunted growth', 'Nutrient deficiency', 'Poor germination', 'Uneven growth', 'Salt deposits', 'Erosion patterns'],
  other: [],
};

const CropDamagePage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // State management
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submissionResponse, setSubmissionResponse] = useState<CropDamageResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Form data state
  const [formData, setFormData] = useState<Partial<CropDamageReport>>({
    location: { latitude: 0, longitude: 0 },
    cropType: '',
    damageType: 'pest_attack',
    severity: 'low',
    affectedArea: {
      size: 0,
      unit: 'acres',
      percentage: 0,
    },
    estimatedLoss: {
      amount: 0,
      currency: 'INR',
      confidence: 'estimated',
    },
    description: '',
    symptoms: [],
    contactInfo: {
      name: '',
      phone: '',
      email: '',
    },
    farmDetails: {
      totalFarmSize: 0,
      farmingType: 'conventional',
      irrigationType: 'rain_fed',
    },
    timeline: {
      firstNoticed: '',
      reportedAt: new Date().toISOString().split('T')[0],
    },
    previousOccurrence: {
      hasOccurred: false,
      frequency: 'first_time',
    },
    actionsTaken: [],
    assistanceRequested: {
      technical: false,
      financial: false,
      insurance: false,
      emergency: false,
      compensation: true,
    },
  });

  // Form validation state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Location state
  const [gettingLocation, setGettingLocation] = useState(false);

  // Get current location
  const getCurrentLocation = () => {
    setGettingLocation(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      setGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        }));
        setGettingLocation(false);
      },
      (error) => {
        const errorMessage = error?.message || error?.toString() || 'Location error';
        setError(`Location error: ${errorMessage}`);
        setGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  };

  // Update form data
  const updateFormData = (updates: Partial<CropDamageReport>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    setError(null);
  };

  // Validate current step
  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    switch (step) {
      case 0: // Basic Information
        if (!formData.cropType) errors.cropType = 'Crop type is required';
        if (!formData.damageType) errors.damageType = 'Damage type is required';
        if (!formData.location?.latitude || !formData.location?.longitude) {
          errors.location = 'Location is required';
        }
        break;

      case 1: // Damage Details
        if (!formData.severity) errors.severity = 'Severity level is required';
        if (!formData.affectedArea?.size || formData.affectedArea.size <= 0) {
          errors.affectedArea = 'Affected area must be greater than 0';
        }
        if (!formData.description?.trim()) errors.description = 'Damage description is required';
        if (!formData.timeline?.firstNoticed) errors.firstNoticed = 'Date first noticed is required';
        break;

      case 2: // Farm Information
        if (!formData.farmDetails?.totalFarmSize || formData.farmDetails.totalFarmSize <= 0) {
          errors.totalFarmSize = 'Total farm size must be greater than 0';
        }
        break;

      case 3: // Contact & Assistance
        if (!formData.contactInfo?.name?.trim()) errors.contactName = 'Contact name is required';
        if (!formData.contactInfo?.phone?.trim()) errors.contactPhone = 'Phone number is required';
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle next step
  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  // Handle previous step
  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  // Handle symptom selection
  const handleSymptomToggle = (symptom: string) => {
    const currentSymptoms = formData.symptoms || [];
    const updatedSymptoms = currentSymptoms.includes(symptom)
      ? currentSymptoms.filter(s => s !== symptom)
      : [...currentSymptoms, symptom];
    
    updateFormData({ symptoms: updatedSymptoms });
  };

  // Handle action taken input
  const handleAddAction = (action: string) => {
    if (action.trim() && !formData.actionsTaken?.includes(action.trim())) {
      updateFormData({
        actionsTaken: [...(formData.actionsTaken || []), action.trim()]
      });
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;

    setLoading(true);
    setError(null);

    try {
      // Submit using the actual API
      const response = await CropCalendarAPI.submitCropDamageReport(formData as CropDamageReport);
      
      setSubmissionResponse(response);
      setSubmissionSuccess(true);
      
    } catch (err: any) {
      setError(err.message || 'Failed to submit damage report');
    } finally {
      setLoading(false);
    }
  };

  // Auto-get location on component mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Update affected area percentage when size changes
  useEffect(() => {
    if (formData.affectedArea?.size && formData.farmDetails?.totalFarmSize) {
      const percentage = Math.min(
        (formData.affectedArea.size / formData.farmDetails.totalFarmSize) * 100,
        100
      );
      updateFormData({
        affectedArea: {
          ...formData.affectedArea,
          percentage: Math.round(percentage * 100) / 100,
        }
      });
    }
  }, [formData.affectedArea?.size, formData.farmDetails?.totalFarmSize]);

  // Reset to first step function
  const resetForm = () => {
    setActiveStep(0);
    setSubmissionSuccess(false);
    setSubmissionResponse(null);
    setError(null);
    setFormData({
      location: { latitude: 0, longitude: 0 },
      cropType: '',
      damageType: 'pest_attack',
      severity: 'low',
      affectedArea: {
        size: 0,
        unit: 'acres',
        percentage: 0,
      },
      estimatedLoss: {
        amount: 0,
        currency: 'INR',
        confidence: 'estimated',
      },
      description: '',
      symptoms: [],
      contactInfo: {
        name: '',
        phone: '',
        email: '',
      },
      farmDetails: {
        totalFarmSize: 0,
        farmingType: 'conventional',
        irrigationType: 'rain_fed',
      },
      timeline: {
        firstNoticed: '',
        reportedAt: new Date().toISOString().split('T')[0],
      },
      previousOccurrence: {
        hasOccurred: false,
        frequency: 'first_time',
      },
      actionsTaken: [],
      assistanceRequested: {
        technical: false,
        financial: false,
        insurance: false,
        emergency: false,
        compensation: true,
      },
    });
  };

  // Success dialog content
  if (submissionSuccess && submissionResponse?.success) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Fade in>
          <Card sx={{ textAlign: 'center', p: 4 }}>
            <CheckCircleIcon 
              sx={{ 
                fontSize: 80, 
                color: designTokens.colors.primary[500],
                mb: 2 
              }} 
            />
            <Typography variant="h4" gutterBottom color="primary" fontWeight="bold">
              Report Submitted Successfully!
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
              Ticket #: {submissionResponse.data?.ticketNumber}
            </Typography>
            
            <Box sx={{ mb: 4 }}>
              <Alert severity="success" sx={{ mb: 2 }}>
                Your crop damage report has been submitted and will be processed within{' '}
                <strong>{submissionResponse.data?.estimatedProcessingTime}</strong>
              </Alert>
              
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Next Steps:
              </Typography>
              <List>
                {submissionResponse.data?.nextSteps?.map((step, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <CheckCircleIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText primary={step} />
                  </ListItem>
                ))}
              </List>
              
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mt: 3 }}>
                Immediate Actions:
              </Typography>
              <List>
                {submissionResponse.data?.immediateActions?.map((action, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <InfoIcon color="info" />
                    </ListItemIcon>
                    <ListItemText primary={action} />
                  </ListItem>
                ))}
              </List>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="contained" 
                onClick={() => navigate('/')}
                startIcon={<ArrowBackIcon />}
              >
                Back to Home
              </Button>
              <Button 
                variant="outlined" 
                onClick={resetForm}
                startIcon={<AddIcon />}
              >
                Submit Another Report
              </Button>
            </Box>
          </Card>
        </Fade>
      </Container>
    );
  }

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
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <IconButton onClick={() => navigate('/')} sx={{ mr: 2 }}>
                <ArrowBackIcon />
              </IconButton>
              <BugReportIcon sx={{ fontSize: 40, color: designTokens.colors.primary[600], mr: 2 }} />
              <Typography variant="h3" fontWeight="bold" color="primary">
                Crop Damage Report
              </Typography>
            </Box>
            <Typography variant="subtitle1" color="text.secondary">
              Report crop damage and get assistance from agricultural experts
            </Typography>
          </Box>
        </Fade>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Stepper */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Stepper activeStep={activeStep} orientation={isMobile ? 'vertical' : 'horizontal'}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Card>
          <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
            {/* Step 0: Basic Information */}
            {activeStep === 0 && (
              <Box>
                <Typography variant="h5" gutterBottom>
                  Basic Information
                </Typography>
                <Grid container spacing={3}>
                  {/* Location */}
                  <Grid size={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <LocationIcon color="primary" />
                      <Typography variant="h6">Farm Location</Typography>
                      <Button
                        size="small"
                        onClick={getCurrentLocation}
                        disabled={gettingLocation}
                        startIcon={gettingLocation ? <CircularProgress size={16} /> : <LocationIcon />}
                      >
                        {gettingLocation ? 'Getting Location...' : 'Get Current Location'}
                      </Button>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Latitude"
                          type="number"
                          value={formData.location?.latitude || ''}
                          onChange={(e) => updateFormData({
                            location: { 
                              ...formData.location!, 
                              latitude: parseFloat(e.target.value) || 0 
                            }
                          })}
                          error={!!validationErrors.location}
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          fullWidth
                          label="Longitude"
                          type="number"
                          value={formData.location?.longitude || ''}
                          onChange={(e) => updateFormData({
                            location: { 
                              ...formData.location!, 
                              longitude: parseFloat(e.target.value) || 0 
                            }
                          })}
                          error={!!validationErrors.location}
                          helperText={validationErrors.location}
                        />
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Crop Type */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Crop Type"
                      value={formData.cropType || ''}
                      onChange={(e) => updateFormData({ cropType: e.target.value })}
                      error={!!validationErrors.cropType}
                      helperText={validationErrors.cropType}
                      placeholder="e.g., Wheat, Rice, Cotton, Sugarcane"
                    />
                  </Grid>

                  {/* Damage Type */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth error={!!validationErrors.damageType}>
                      <InputLabel>Damage Type</InputLabel>
                      <Select
                        value={formData.damageType || ''}
                        onChange={(e) => updateFormData({ damageType: e.target.value as any })}
                        label="Damage Type"
                      >
                        {damageTypes.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <span>{type.icon}</span>
                              <Box>
                                <Typography variant="body2" fontWeight="bold">
                                  {type.label}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {type.description}
                                </Typography>
                              </Box>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Step 1: Damage Details */}
            {activeStep === 1 && (
              <Box>
                <Typography variant="h5" gutterBottom>
                  Damage Details
                </Typography>
                <Grid container spacing={3}>
                  {/* Severity */}
                  <Grid size={12}>
                    <Typography variant="h6" gutterBottom>
                      Damage Severity
                    </Typography>
                    <Grid container spacing={2}>
                      {severityLevels.map((level) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={level.value}>
                          <Paper
                            sx={{
                              p: 2,
                              cursor: 'pointer',
                              border: formData.severity === level.value ? 2 : 1,
                              borderColor: formData.severity === level.value ? level.color : 'divider',
                              '&:hover': { borderColor: level.color },
                            }}
                            onClick={() => updateFormData({ severity: level.value as any })}
                          >
                            <Box sx={{ textAlign: 'center' }}>
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  backgroundColor: level.color,
                                  borderRadius: '50%',
                                  margin: '0 auto 8px',
                                }}
                              />
                              <Typography variant="subtitle2" fontWeight="bold">
                                {level.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {level.description}
                              </Typography>
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>

                  {/* Affected Area */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Affected Area Size"
                      type="number"
                      value={formData.affectedArea?.size || ''}
                      onChange={(e) => updateFormData({
                        affectedArea: {
                          ...formData.affectedArea!,
                          size: parseFloat(e.target.value) || 0,
                        }
                      })}
                      error={!!validationErrors.affectedArea}
                      helperText={validationErrors.affectedArea}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Unit</InputLabel>
                      <Select
                        value={formData.affectedArea?.unit || 'acres'}
                        onChange={(e) => updateFormData({
                          affectedArea: {
                            ...formData.affectedArea!,
                            unit: e.target.value as any,
                          }
                        })}
                        label="Unit"
                      >
                        <MenuItem value="acres">Acres</MenuItem>
                        <MenuItem value="hectares">Hectares</MenuItem>
                        <MenuItem value="square_meters">Square Meters</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  {/* Timeline */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Date First Noticed"
                      type="date"
                      value={formData.timeline?.firstNoticed || ''}
                      onChange={(e) => updateFormData({
                        timeline: {
                          ...formData.timeline!,
                          firstNoticed: e.target.value,
                        }
                      })}
                      InputLabelProps={{ shrink: true }}
                      error={!!validationErrors.firstNoticed}
                      helperText={validationErrors.firstNoticed}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Estimated Loss Amount (₹)"
                      type="number"
                      value={formData.estimatedLoss?.amount || ''}
                      onChange={(e) => updateFormData({
                        estimatedLoss: {
                          ...formData.estimatedLoss!,
                          amount: parseFloat(e.target.value) || 0,
                        }
                      })}
                    />
                  </Grid>

                  {/* Description */}
                  <Grid size={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      label="Detailed Description"
                      value={formData.description || ''}
                      onChange={(e) => updateFormData({ description: e.target.value })}
                      error={!!validationErrors.description}
                      helperText={validationErrors.description || 'Describe the damage, possible causes, and current condition'}
                      placeholder="Describe the damage in detail including when it started, how it spread, and current condition..."
                    />
                  </Grid>

                  {/* Symptoms */}
                  <Grid size={12}>
                    <Typography variant="h6" gutterBottom>
                      Symptoms Observed
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {(symptomsByDamageType[formData.damageType || 'pest_attack'] || []).map((symptom) => (
                        <Chip
                          key={symptom}
                          label={symptom}
                          clickable
                          color={formData.symptoms?.includes(symptom) ? 'primary' : 'default'}
                          onClick={() => handleSymptomToggle(symptom)}
                        />
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Step 2: Farm Information */}
            {activeStep === 2 && (
              <Box>
                <Typography variant="h5" gutterBottom>
                  Farm Information
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Farm Name (Optional)"
                      value={formData.farmDetails?.farmName || ''}
                      onChange={(e) => updateFormData({
                        farmDetails: {
                          ...formData.farmDetails!,
                          farmName: e.target.value,
                        }
                      })}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Total Farm Size (acres)"
                      type="number"
                      value={formData.farmDetails?.totalFarmSize || ''}
                      onChange={(e) => updateFormData({
                        farmDetails: {
                          ...formData.farmDetails!,
                          totalFarmSize: parseFloat(e.target.value) || 0,
                        }
                      })}
                      error={!!validationErrors.totalFarmSize}
                      helperText={validationErrors.totalFarmSize}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Farming Type</InputLabel>
                      <Select
                        value={formData.farmDetails?.farmingType || 'conventional'}
                        onChange={(e) => updateFormData({
                          farmDetails: {
                            ...formData.farmDetails!,
                            farmingType: e.target.value as any,
                          }
                        })}
                        label="Farming Type"
                      >
                        <MenuItem value="organic">Organic Farming</MenuItem>
                        <MenuItem value="conventional">Conventional Farming</MenuItem>
                        <MenuItem value="mixed">Mixed (Organic + Conventional)</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Irrigation Type</InputLabel>
                      <Select
                        value={formData.farmDetails?.irrigationType || 'rain_fed'}
                        onChange={(e) => updateFormData({
                          farmDetails: {
                            ...formData.farmDetails!,
                            irrigationType: e.target.value as any,
                          }
                        })}
                        label="Irrigation Type"
                      >
                        <MenuItem value="rain_fed">Rain Fed</MenuItem>
                        <MenuItem value="canal">Canal Irrigation</MenuItem>
                        <MenuItem value="bore_well">Bore Well</MenuItem>
                        <MenuItem value="drip">Drip Irrigation</MenuItem>
                        <MenuItem value="sprinkler">Sprinkler System</MenuItem>
                        <MenuItem value="mixed">Mixed Sources</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={12}>
                    <TextField
                      fullWidth
                      label="Soil Type (Optional)"
                      value={formData.farmDetails?.soilType || ''}
                      onChange={(e) => updateFormData({
                        farmDetails: {
                          ...formData.farmDetails!,
                          soilType: e.target.value,
                        }
                      })}
                      placeholder="e.g., Clay, Sandy, Loamy, Black soil"
                    />
                  </Grid>

                  {/* Affected Area Percentage Display */}
                  {formData.affectedArea?.percentage && (
                    <Grid size={12}>
                      <Alert severity="info">
                        Affected area represents {formData.affectedArea.percentage.toFixed(1)}% of your total farm
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}

            {/* Step 3: Contact & Assistance */}
            {activeStep === 3 && (
              <Box>
                <Typography variant="h5" gutterBottom>
                  Contact Information & Assistance Required
                </Typography>
                <Grid container spacing={3}>
                  {/* Contact Information */}
                  <Grid size={12}>
                    <Typography variant="h6" gutterBottom>
                      Contact Information
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      value={formData.contactInfo?.name || ''}
                      onChange={(e) => updateFormData({
                        contactInfo: {
                          ...formData.contactInfo!,
                          name: e.target.value,
                        }
                      })}
                      error={!!validationErrors.contactName}
                      helperText={validationErrors.contactName}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={formData.contactInfo?.phone || ''}
                      onChange={(e) => updateFormData({
                        contactInfo: {
                          ...formData.contactInfo!,
                          phone: e.target.value,
                        }
                      })}
                      error={!!validationErrors.contactPhone}
                      helperText={validationErrors.contactPhone}
                    />
                  </Grid>

                  <Grid size={12}>
                    <TextField
                      fullWidth
                      label="Email Address (Optional)"
                      type="email"
                      value={formData.contactInfo?.email || ''}
                      onChange={(e) => updateFormData({
                        contactInfo: {
                          ...formData.contactInfo!,
                          email: e.target.value,
                        }
                      })}
                    />
                  </Grid>

                  {/* Assistance Required */}
                  <Grid size={12}>
                    <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                      Type of Assistance Required
                    </Typography>
                    <FormGroup>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.assistanceRequested?.technical || false}
                            onChange={(e) => updateFormData({
                              assistanceRequested: {
                                ...formData.assistanceRequested!,
                                technical: e.target.checked,
                              }
                            })}
                          />
                        }
                        label="Technical Assistance (Expert advice, treatment recommendations)"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.assistanceRequested?.financial || false}
                            onChange={(e) => updateFormData({
                              assistanceRequested: {
                                ...formData.assistanceRequested!,
                                financial: e.target.checked,
                              }
                            })}
                          />
                        }
                        label="Financial Assistance (Loans, subsidies, grants)"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.assistanceRequested?.insurance || false}
                            onChange={(e) => updateFormData({
                              assistanceRequested: {
                                ...formData.assistanceRequested!,
                                insurance: e.target.checked,
                              }
                            })}
                          />
                        }
                        label="Insurance Claim Support"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.assistanceRequested?.compensation || false}
                            onChange={(e) => updateFormData({
                              assistanceRequested: {
                                ...formData.assistanceRequested!,
                                compensation: e.target.checked,
                              }
                            })}
                          />
                        }
                        label="Government Compensation"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.assistanceRequested?.emergency || false}
                            onChange={(e) => updateFormData({
                              assistanceRequested: {
                                ...formData.assistanceRequested!,
                                emergency: e.target.checked,
                              }
                            })}
                          />
                        }
                        label="Emergency Response (Immediate intervention required)"
                      />
                    </FormGroup>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Step 4: Review & Submit */}
            {activeStep === 4 && (
              <Box>
                <Typography variant="h5" gutterBottom>
                  Review & Submit
                </Typography>
                
                <Alert severity="info" sx={{ mb: 3 }}>
                  Please review all information before submitting. Once submitted, you will receive a tracking number to monitor the status of your report.
                </Alert>

                <Grid container spacing={2}>
                  {/* Summary Cards */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2, mb: 2 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        Damage Overview
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography><strong>Crop:</strong> {formData.cropType}</Typography>
                        <Typography><strong>Damage Type:</strong> {damageTypes.find(d => d.value === formData.damageType)?.label}</Typography>
                        <Typography><strong>Severity:</strong> {severityLevels.find(s => s.value === formData.severity)?.label}</Typography>
                        <Typography><strong>Affected Area:</strong> {formData.affectedArea?.size} {formData.affectedArea?.unit}</Typography>
                        <Typography><strong>Estimated Loss:</strong> ₹{formData.estimatedLoss?.amount?.toLocaleString()}</Typography>
                      </Box>
                    </Paper>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 2, mb: 2 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        Contact Information
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Typography><strong>Name:</strong> {formData.contactInfo?.name}</Typography>
                        <Typography><strong>Phone:</strong> {formData.contactInfo?.phone}</Typography>
                        {formData.contactInfo?.email && (
                          <Typography><strong>Email:</strong> {formData.contactInfo.email}</Typography>
                        )}
                        <Typography><strong>Farm Size:</strong> {formData.farmDetails?.totalFarmSize} acres</Typography>
                      </Box>
                    </Paper>
                  </Grid>

                  <Grid size={12}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom color="primary">
                        Assistance Requested
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {formData.assistanceRequested?.technical && <Chip label="Technical Assistance" color="primary" />}
                        {formData.assistanceRequested?.financial && <Chip label="Financial Assistance" color="primary" />}
                        {formData.assistanceRequested?.insurance && <Chip label="Insurance Support" color="primary" />}
                        {formData.assistanceRequested?.compensation && <Chip label="Government Compensation" color="primary" />}
                        {formData.assistanceRequested?.emergency && <Chip label="Emergency Response" color="error" />}
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Navigation Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                onClick={handleBack}
                disabled={activeStep === 0}
                startIcon={<ArrowBackIcon />}
              >
                Back
              </Button>
              
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                  size="large"
                >
                  {loading ? 'Submitting...' : 'Submit Report'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default CropDamagePage;
