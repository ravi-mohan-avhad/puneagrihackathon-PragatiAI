import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  IconButton,
  InputAdornment,
  Divider,
  Stack,
  useTheme,
  useMediaQuery,
  Fade,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  Collapse
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Agriculture,
  Person,
  Phone,
  LocationOn,
  Business,
  CheckCircle,
  ArrowBack,
  ArrowForward
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { designTokens } from '../theme/theme';

interface RegistrationForm {
  // Personal Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  
  // Farm Info
  farmName: string;
  farmSize: string;
  location: string;
  state: string;
  district: string;
  primaryCrop: string;
  
  // Terms & Preferences
  agreeToTerms: boolean;
  subscribeNewsletter: boolean;
}

const STEPS = ['Personal Info', 'Farm Details', 'Complete'];

const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'
];

const CROPS = [
  'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Soybean',
  'Groundnut', 'Sunflower', 'Mustard', 'Bajra', 'Jowar', 'Barley',
  'Gram', 'Arhar', 'Moong', 'Urad', 'Other'
];

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<RegistrationForm>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    farmName: '',
    farmSize: '',
    location: '',
    state: '',
    district: '',
    primaryCrop: '',
    agreeToTerms: false,
    subscribeNewsletter: true
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationForm, string>>>({});
  const [success, setSuccess] = useState('');

  const handleInputChange = (field: keyof RegistrationForm) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: any } }
  ) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const handleCheckboxChange = (field: keyof RegistrationForm) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.checked
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof RegistrationForm, string>> = {};
    
    if (step === 0) {
      // Personal Info validation
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
      if (!/^[6-9]\d{9}$/.test(formData.phone)) newErrors.phone = 'Invalid phone number';
      if (!formData.password) newErrors.password = 'Password is required';
      if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (step === 1) {
      // Farm Info validation
      if (!formData.farmName.trim()) newErrors.farmName = 'Farm name is required';
      if (!formData.farmSize.trim()) newErrors.farmSize = 'Farm size is required';
      if (!formData.location.trim()) newErrors.location = 'Location is required';
      if (!formData.state) newErrors.state = 'State is required';
      if (!formData.primaryCrop) newErrors.primaryCrop = 'Primary crop is required';
    }
    
    if (step === 2) {
      // Final validation
      if (!formData.agreeToTerms) newErrors.agreeToTerms = 'You must agree to terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;
    
    setLoading(true);
    
    try {
      const { AuthAPI } = await import('../services/api');
      const response = await AuthAPI.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        farmName: formData.farmName,
        farmSize: formData.farmSize,
        location: formData.location,
        state: formData.state,
        district: formData.district,
        primaryCrop: formData.primaryCrop
      });
      
      if (response.success) {
        setSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setErrors({ email: response.message || 'Registration failed. Please try again.' });
      }
    } catch (error) {
      setErrors({ email: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const renderPersonalInfo = () => (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth
          label="First Name"
          value={formData.firstName}
          onChange={handleInputChange('firstName')}
          error={!!errors.firstName}
          helperText={errors.firstName}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Person color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }
          }}
        />
        
        <TextField
          fullWidth
          label="Last Name"
          value={formData.lastName}
          onChange={handleInputChange('lastName')}
          error={!!errors.lastName}
          helperText={errors.lastName}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }
          }}
        />
      </Stack>

      <TextField
        fullWidth
        type="email"
        label="Email Address"
        value={formData.email}
        onChange={handleInputChange('email')}
        error={!!errors.email}
        helperText={errors.email}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Email color="action" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />

      <TextField
        fullWidth
        label="Phone Number"
        value={formData.phone}
        onChange={handleInputChange('phone')}
        error={!!errors.phone}
        helperText={errors.phone || 'Enter 10-digit mobile number'}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Phone color="action" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />

      <TextField
        fullWidth
        type={showPassword ? 'text' : 'password'}
        label="Password"
        value={formData.password}
        onChange={handleInputChange('password')}
        error={!!errors.password}
        helperText={errors.password || 'Minimum 6 characters'}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Lock color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />

      <TextField
        fullWidth
        type={showConfirmPassword ? 'text' : 'password'}
        label="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleInputChange('confirmPassword')}
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Lock color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                edge="end"
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />
    </Stack>
  );

  const renderFarmInfo = () => (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <TextField
        fullWidth
        label="Farm Name"
        value={formData.farmName}
        onChange={handleInputChange('farmName')}
        error={!!errors.farmName}
        helperText={errors.farmName}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Business color="action" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          fullWidth
          label="Farm Size (acres)"
          value={formData.farmSize}
          onChange={handleInputChange('farmSize')}
          error={!!errors.farmSize}
          helperText={errors.farmSize}
          type="number"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }
          }}
        />

        <FormControl fullWidth error={!!errors.primaryCrop}>
          <InputLabel>Primary Crop</InputLabel>
          <Select
            value={formData.primaryCrop}
            onChange={handleInputChange('primaryCrop')}
            label="Primary Crop"
            sx={{
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }}
          >
            {CROPS.map(crop => (
              <MenuItem key={crop} value={crop}>{crop}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <TextField
        fullWidth
        label="Farm Location"
        value={formData.location}
        onChange={handleInputChange('location')}
        error={!!errors.location}
        helperText={errors.location || 'Village/Town/City'}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LocationOn color="action" />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }
        }}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <FormControl fullWidth error={!!errors.state}>
          <InputLabel>State</InputLabel>
          <Select
            value={formData.state}
            onChange={handleInputChange('state')}
            label="State"
            sx={{
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }}
          >
            {STATES.map(state => (
              <MenuItem key={state} value={state}>{state}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          fullWidth
          label="District"
          value={formData.district}
          onChange={handleInputChange('district')}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              fontSize: { xs: '0.9rem', sm: '1rem' },
            }
          }}
        />
      </Stack>
    </Stack>
  );

  const renderComplete = () => (
    <Stack spacing={3} alignItems="center">
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: { xs: 80, sm: 100 },
          height: { xs: 80, sm: 100 },
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${designTokens.colors.primary[500]}, ${designTokens.colors.earth[500]})`,
          mb: 2,
        }}
      >
        <CheckCircle sx={{ fontSize: { xs: 40, sm: 50 }, color: 'white' }} />
      </Box>

      <Typography 
        variant={isMobile ? 'h5' : 'h4'} 
        textAlign="center"
        sx={{ fontWeight: designTokens.typography.fontWeight.bold }}
      >
        Almost Ready!
      </Typography>

      <Typography 
        variant="body1" 
        textAlign="center" 
        color="text.secondary"
        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
      >
        Please review and agree to our terms to complete your registration.
      </Typography>

      <Box sx={{ width: '100%' }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={formData.agreeToTerms}
              onChange={handleCheckboxChange('agreeToTerms')}
              color="primary"
            />
          }
          label={
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              I agree to the{' '}
              <Link href="#" color="primary">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="#" color="primary">
                Privacy Policy
              </Link>
            </Typography>
          }
        />
        {errors.agreeToTerms && (
          <Typography color="error" variant="caption" sx={{ ml: 4 }}>
            {errors.agreeToTerms}
          </Typography>
        )}
      </Box>

      <FormControlLabel
        control={
          <Checkbox
            checked={formData.subscribeNewsletter}
            onChange={handleCheckboxChange('subscribeNewsletter')}
            color="primary"
          />
        }
        label={
          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Subscribe to newsletters and farming tips
          </Typography>
        }
      />

      {success && (
        <Alert severity="success" sx={{ width: '100%', borderRadius: 2 }}>
          {success}
        </Alert>
      )}
    </Stack>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, 
          ${designTokens.colors.primary[50]} 0%, 
          ${designTokens.colors.earth[50]} 30%, 
          ${designTokens.colors.primary[100]} 70%, 
          ${designTokens.colors.earth[100]} 100%)`,
        py: { xs: 2, sm: 4 },
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234CAF50' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          opacity: 0.3,
        }
      }}
    >
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <Fade in timeout={800}>
          <Paper
            elevation={isMobile ? 2 : 8}
            sx={{
              p: { xs: 3, sm: 4, md: 5 },
              borderRadius: { xs: 2, sm: 3 },
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${designTokens.colors.primary[200]}`,
            }}
          >
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: { xs: 3, sm: 4 } }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: { xs: 60, sm: 80 },
                  height: { xs: 60, sm: 80 },
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${designTokens.colors.primary[500]}, ${designTokens.colors.earth[500]})`,
                  mb: 2,
                }}
              >
                <Agriculture sx={{ fontSize: { xs: 30, sm: 40 }, color: 'white' }} />
              </Box>
              
              <Typography 
                variant={isMobile ? 'h4' : 'h3'} 
                component="h1"
                sx={{
                  fontWeight: designTokens.typography.fontWeight.bold,
                  background: `linear-gradient(135deg, ${designTokens.colors.primary[600]}, ${designTokens.colors.earth[600]})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mb: 1,
                }}
              >
                Join PRAGATI.AI
              </Typography>
              
              <Typography 
                variant={isMobile ? 'body1' : 'h6'} 
                color="text.secondary"
                sx={{ fontSize: { xs: '1rem', sm: '1.125rem' } }}
              >
                Create your farming account
              </Typography>
            </Box>

            {/* Stepper */}
            <Stepper 
              activeStep={activeStep} 
              sx={{ 
                mb: { xs: 3, sm: 4 },
                '& .MuiStepLabel-label': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }
                }
              }}
            >
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel>{isMobile ? '' : label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* Form Content */}
            <Box sx={{ mb: { xs: 3, sm: 4 } }}>
              {activeStep === 0 && renderPersonalInfo()}
              {activeStep === 1 && renderFarmInfo()}
              {activeStep === 2 && renderComplete()}
            </Box>

            {/* Navigation Buttons */}
            <Stack 
              direction="row" 
              spacing={2} 
              justifyContent="space-between"
            >
              <Button
                onClick={activeStep === 0 ? () => navigate('/login') : handleBack}
                startIcon={<ArrowBack />}
                sx={{
                  color: designTokens.colors.neutral[600],
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  textTransform: 'none',
                }}
              >
                {activeStep === 0 ? 'Back to Login' : 'Back'}
              </Button>

              <Button
                onClick={activeStep === STEPS.length - 1 ? handleSubmit : handleNext}
                endIcon={activeStep === STEPS.length - 1 ? undefined : <ArrowForward />}
                variant="contained"
                disabled={loading}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1, sm: 1.5 },
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  fontWeight: designTokens.typography.fontWeight.semibold,
                  background: `linear-gradient(135deg, ${designTokens.colors.primary[500]}, ${designTokens.colors.primary[600]})`,
                  borderRadius: 2,
                  textTransform: 'none',
                  '&:hover': {
                    background: `linear-gradient(135deg, ${designTokens.colors.primary[600]}, ${designTokens.colors.primary[700]})`,
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : activeStep === STEPS.length - 1 ? (
                  'Complete Registration'
                ) : (
                  'Continue'
                )}
              </Button>
            </Stack>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default RegisterPage;
