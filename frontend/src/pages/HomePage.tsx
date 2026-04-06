import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  useTheme, 
  useMediaQuery,
  Fade,
  Grow,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ActionTile from '../components/ActionTile';
import SOSButton from '../components/SOSButton';
import { CropCalendarAPI } from '../services/api';
import { designTokens } from '../theme/theme';
import { AppIcons } from '../components/icons/AppIcons';
import { 
  WbSunny as WeatherSunnyIcon,
  Nature as SustainableIcon,
  LocalHospital as EmergencyIcon,
  Event as CropCalendarIcon,
  AccountBalance as GovernmentIcon,
  Store as MandiIcon,
  BugReport as CropDamageIcon,
  Gavel as ReliefIcon
} from '@mui/icons-material';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const handleSOSEmergency = async (emergencyData: any) => {
    try {
      console.log('SOS Emergency Data:', emergencyData);
      const response = await CropCalendarAPI.submitSOSEmergency(emergencyData);
      console.log('Emergency submitted successfully:', response);
      
      alert(`Emergency request submitted! 
      Ticket #: ${response.ticketNumber}
      Estimated response time: ${response.estimatedResponseTime}
      
      Emergency responders have been notified.`);
      
    } catch (error: any) {
      console.error('Failed to submit emergency:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to submit emergency request. Please try again or call 911 for immediate assistance.';
      alert(errorMessage);
    }
  };

  const modules = [
    {
      title: 'Crop Calendar',
      subtitle: 'AI-powered planning with satellite data',
      icon: <CropCalendarIcon sx={{ fontSize: 'inherit' }} />,
      path: '/crop-calendar',
      color: 'primary' as const,
      size: 'lg' as const
    },
    {
      title: 'Weather',
      subtitle: 'Real-time conditions & forecasts',
      icon: <WeatherSunnyIcon sx={{ fontSize: 'inherit' }} />,
      path: '/weather',
      color: 'info' as const,
      size: 'md' as const
    },
    {
      title: 'Crop Damage Report',
      subtitle: 'Report and track crop damage',
      icon: <CropDamageIcon sx={{ fontSize: 'inherit' }} />,
      path: '/crop-damage',
      color: 'warning' as const,
      size: 'md' as const,
      badge: 'NEW'
    },
    {
      title: 'पीक नुकसान भरपाई',
      subtitle: 'Crop Damage Relief Claims',
      icon: <ReliefIcon sx={{ fontSize: 'inherit' }} />,
      path: '/crop-damage-relief',
      color: 'earth' as const,
      size: 'md' as const,
      badge: 'NEW'
    },
    {
      title: 'Mandi Data',
      subtitle: 'Live market prices & analytics',
      icon: <MandiIcon sx={{ fontSize: 'inherit' }} />,
      path: '/mandi-data',
      color: 'success' as const,
      size: 'md' as const,
      badge: 'LIVE'
    },
    {
      title: 'Government Schemes',
      subtitle: 'Agricultural support & benefits',
      icon: <GovernmentIcon sx={{ fontSize: 'inherit' }} />,
      path: '/government-schemes',
      color: 'government' as const,
      size: 'md' as const
    },
    {
      title: 'Sustainable Practices',
      subtitle: 'Eco-friendly farming methods',
      icon: <SustainableIcon sx={{ fontSize: 'inherit' }} />,
      path: '/sustainable-practices',
      color: 'earth' as const,
      size: 'md' as const
    },
    {
      title: 'Debt Counseling',
      subtitle: 'Smart financial management',
      icon: <AppIcons.DebtCounseling sx={{ fontSize: 'inherit' }} />,
      path: '/debt-counseling',
      color: 'finance' as const,
      size: 'md' as const
    },
    {
      title: 'SOS Emergency',
      subtitle: 'Instant agricultural assistance',
      icon: <EmergencyIcon sx={{ fontSize: 'inherit' }} />,
      path: '/sos-emergency',
      color: 'emergency' as const,
      size: 'md' as const,
      badge: '24/7'
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: `linear-gradient(145deg, 
        #ffffff 0%, 
        ${designTokens.colors.primary[50]} 40%, 
        ${designTokens.colors.earth[50]} 70%, 
        #f8fffe 100%)`,
      position: 'relative',
    }}>
      {/* Subtle Background Texture */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.03,
          backgroundImage: `radial-gradient(circle at 25% 25%, ${designTokens.colors.primary[200]} 0%, transparent 50%), 
                           radial-gradient(circle at 75% 75%, ${designTokens.colors.earth[200]} 0%, transparent 50%)`,
          zIndex: 0,
        }}
      />

      <Container 
        maxWidth="md" 
        sx={{ 
          py: { xs: 2, sm: 3 },
          px: { xs: 2, sm: 3 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Clean, Mobile-Friendly Header */}
        <Fade in timeout={800}>
          <Box sx={{ 
            textAlign: 'center', 
            mb: { xs: 2, sm: 3 },
            px: { xs: 1, sm: 2 },
            position: 'relative'
          }}>
            {/* Simple Logo with Elegant Typography */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              mb: { xs: 1, sm: 1.5 },
              gap: 1
            }}>
              <Box
                sx={{
                  fontSize: { xs: '2.5rem', sm: '3rem' },
                  lineHeight: 1,
                  background: `linear-gradient(135deg, 
                    ${designTokens.colors.primary[500]} 0%, 
                    ${designTokens.colors.earth[600]} 50%,
                    ${designTokens.colors.primary[700]} 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                }}
              >
                🌱
              </Box>
              <Typography 
                variant="h3"
                component="h1"
                sx={{ 
                  fontWeight: 700,
                  fontSize: { xs: '1.75rem', sm: '2.25rem' },
                  lineHeight: 1,
                  background: `linear-gradient(135deg, 
                    ${designTokens.colors.primary[600]} 0%, 
                    ${designTokens.colors.earth[700]} 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.02em',
                }}
              >
                PRAGATI.AI
              </Typography>
            </Box>
            
            {/* Minimal Tagline */}
            <Typography 
              variant="body2"
              sx={{ 
                color: designTokens.colors.primary[700],
                fontSize: { xs: '0.875rem', sm: '1rem' },
                fontWeight: 500,
                letterSpacing: '0.5px',
                opacity: 0.85,
              }}
            >
              Smart Farming Solutions
            </Typography>
            
            {/* Elegant Feature Indicators */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: { xs: 1.5, sm: 2.5 },
                mt: { xs: 2, sm: 3 },
                flexWrap: 'wrap',
              }}
            >
              {[
                { label: 'Real-time', icon: '📊' },
                { label: 'AI-Powered', icon: '🤖' },
                { label: 'Trusted', icon: '✨' },
              ].map((feature, index) => (
                <Grow in timeout={600 + index * 200} key={feature.label}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: { xs: 1.5, sm: 2 },
                      py: { xs: 0.5, sm: 0.75 },
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                      borderRadius: 3,
                      border: `1px solid ${designTokens.colors.primary[200]}`,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <Typography sx={{ fontSize: '1rem' }}>{feature.icon}</Typography>
                    <Typography 
                      variant="caption"
                      sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        fontWeight: 600,
                        color: designTokens.colors.primary[700],
                        letterSpacing: '0.5px',
                      }}
                    >
                      {feature.label}
                    </Typography>
                  </Box>
                </Grow>
              ))}
            </Box>
          </Box>
        </Fade>

        {/* Clean Modules Grid */}
        <Fade in timeout={1000}>
          <Box sx={{ mb: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6"
              component="h2"
              textAlign="center"
              sx={{
                fontWeight: 600,
                color: designTokens.colors.primary[700],
                mb: { xs: 2, sm: 3 },
                fontSize: { xs: '1.125rem', sm: '1.25rem' },
                letterSpacing: 'normal',
              }}
            >
              Farming Tools
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)', 
                  md: 'repeat(4, 1fr)',
                },
                gap: { xs: 1.25, sm: 1.5, md: 2 },
                justifyItems: 'center',
                maxWidth: '100%',
                mx: 'auto',
              }}
            >
              {modules.map((module, index) => (
                <Grow in timeout={800 + index * 150} key={module.title}>
                  <Box sx={{ 
                    width: '100%', 
                    maxWidth: { xs: 140, sm: 160, md: 180 },
                  }}>
                    <ActionTile
                      title={module.title}
                      subtitle={module.subtitle}
                      icon={module.icon}
                      color={module.color}
                      size={isMobile ? 'sm' : 'md'}
                      onClick={() => navigate(module.path)}
                      badge={module.badge}
                    />
                  </Box>
                </Grow>
              ))}
            </Box>
          </Box>
        </Fade>

        {/* SOS Emergency Button */}
        <Fade in timeout={1200}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center',
            mb: { xs: 3, sm: 4 }
          }}>
            <SOSButton onEmergencySubmit={handleSOSEmergency} />
          </Box>
        </Fade>
      </Container>
    </Box>
  );
};

export default HomePage;
