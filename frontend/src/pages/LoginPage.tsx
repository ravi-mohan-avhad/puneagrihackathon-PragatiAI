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
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Agriculture,
  Google,
  Facebook,
  Phone
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { designTokens } from '../theme/theme';

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (field: keyof LoginForm) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { AuthAPI } = await import('../services/api');
      const response = await AuthAPI.login({
        email: formData.email,
        password: formData.password
      });
      
      if (response.success) {
        setSuccess('Login successful! Redirecting...');
        setTimeout(() => {
          navigate('/');
        }, 1000);
      } else {
        setError(response.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Login with ${provider}`);
    // Implement social login here
  };

  const isFormValid = formData.email.trim() && formData.password.length >= 6;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, 
          ${designTokens.colors.primary[50]} 0%, 
          ${designTokens.colors.earth[50]} 30%, 
          ${designTokens.colors.primary[100]} 70%, 
          ${designTokens.colors.earth[100]} 100%)`,
        display: 'flex',
        alignItems: 'center',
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
      <Container 
        maxWidth="sm" 
        sx={{ 
          position: 'relative', 
          zIndex: 1,
          px: { xs: 2, sm: 3 }
        }}
      >
        <Fade in timeout={800}>
          <Paper
            elevation={isMobile ? 2 : 8}
            sx={{
              p: { xs: 3, sm: 4, md: 5 },
              borderRadius: { xs: 2, sm: 3 },
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${designTokens.colors.primary[200]}`,
              boxShadow: isMobile 
                ? designTokens.shadows.md 
                : designTokens.shadows.xl,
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
                  boxShadow: designTokens.shadows.lg,
                }}
              >
                <Agriculture 
                  sx={{ 
                    fontSize: { xs: 30, sm: 40 }, 
                    color: 'white' 
                  }} 
                />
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
                Welcome Back
              </Typography>
              
              <Typography 
                variant={isMobile ? 'body1' : 'h6'} 
                color="text.secondary"
                sx={{ 
                  fontSize: { xs: '1rem', sm: '1.125rem' }
                }}
              >
                Sign in to your PRAGATI.AI account
              </Typography>
            </Box>

            {/* Error/Success Messages */}
            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3, 
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  borderRadius: 2
                }}
              >
                {error}
              </Alert>
            )}
            
            {success && (
              <Alert 
                severity="success" 
                sx={{ 
                  mb: 3, 
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  borderRadius: 2
                }}
              >
                {success}
              </Alert>
            )}

            {/* Demo Credentials Info */}
            <Alert 
              severity="info" 
              sx={{ 
                mb: 3, 
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                borderRadius: 2
              }}
            >
              <strong>Demo Login:</strong><br />
              Email: demo@farmer.com<br />
              Password: farmer123
            </Alert>

            {/* Login Form */}
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                type="email"
                label="Email Address"
                value={formData.email}
                onChange={handleInputChange('email')}
                required
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: { xs: 2, sm: 3 },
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
                required
                disabled={loading}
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
                        disabled={loading}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: { xs: 2, sm: 3 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                  }
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={!isFormValid || loading}
                sx={{
                  py: { xs: 1.5, sm: 2 },
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  fontWeight: designTokens.typography.fontWeight.semibold,
                  background: `linear-gradient(135deg, ${designTokens.colors.primary[500]}, ${designTokens.colors.primary[600]})`,
                  borderRadius: 2,
                  textTransform: 'none',
                  mb: { xs: 2, sm: 3 },
                  '&:hover': {
                    background: `linear-gradient(135deg, ${designTokens.colors.primary[600]}, ${designTokens.colors.primary[700]})`,
                    transform: 'translateY(-1px)',
                    boxShadow: designTokens.shadows.lg,
                  },
                  '&:disabled': {
                    background: designTokens.colors.neutral[300],
                  }
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Sign In'
                )}
              </Button>

              {/* Forgot Password Link */}
              <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
                <Link
                  component="button"
                  type="button"
                  onClick={() => console.log('Forgot password')}
                  sx={{
                    textDecoration: 'none',
                    color: designTokens.colors.primary[600],
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    '&:hover': {
                      textDecoration: 'underline',
                    }
                  }}
                >
                  Forgot your password?
                </Link>
              </Box>

              {/* Divider */}
              <Divider sx={{ my: { xs: 2, sm: 3 } }}>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Or continue with
                </Typography>
              </Divider>

              {/* Social Login Buttons */}
              <Stack 
                direction={isMobile ? 'column' : 'row'} 
                spacing={2} 
                sx={{ mb: { xs: 2, sm: 3 } }}
              >
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Google />}
                  onClick={() => handleSocialLogin('Google')}
                  sx={{
                    py: { xs: 1, sm: 1.5 },
                    borderColor: designTokens.colors.neutral[300],
                    color: designTokens.colors.neutral[700],
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: designTokens.colors.primary[400],
                      background: designTokens.colors.primary[50],
                    }
                  }}
                >
                  Google
                </Button>
                
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Phone />}
                  onClick={() => handleSocialLogin('Phone')}
                  sx={{
                    py: { xs: 1, sm: 1.5 },
                    borderColor: designTokens.colors.neutral[300],
                    color: designTokens.colors.neutral[700],
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: designTokens.colors.earth[400],
                      background: designTokens.colors.earth[50],
                    }
                  }}
                >
                  Phone
                </Button>
              </Stack>

              {/* Sign Up Link */}
              <Box sx={{ textAlign: 'center' }}>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Don't have an account?{' '}
                  <Link
                    component="button"
                    type="button"
                    onClick={() => navigate('/register')}
                    sx={{
                      textDecoration: 'none',
                      color: designTokens.colors.primary[600],
                      fontWeight: designTokens.typography.fontWeight.semibold,
                      '&:hover': {
                        textDecoration: 'underline',
                      }
                    }}
                  >
                    Sign up here
                  </Link>
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Fade>

        {/* Background Decorative Elements */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 20, sm: 40 },
            left: { xs: 20, sm: 60 },
            fontSize: { xs: '2rem', sm: '3rem' },
            opacity: 0.1,
            zIndex: 0,
          }}
        >
          🌾
        </Box>
        <Box
          sx={{
            position: 'absolute',
            bottom: { xs: 20, sm: 40 },
            right: { xs: 20, sm: 60 },
            fontSize: { xs: '2rem', sm: '3rem' },
            opacity: 0.1,
            zIndex: 0,
          }}
        >
          🌱
        </Box>
      </Container>
    </Box>
  );
};

export default LoginPage;
