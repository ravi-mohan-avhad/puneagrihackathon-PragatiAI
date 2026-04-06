import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { 
  Agriculture, 
  Home, 
  CalendarToday, 
  Menu as MenuIcon, 
  Cloud,
  Emergency,
  Login,
  PersonAdd
} from '@mui/icons-material';
import { designTokens } from '../theme/theme';

const Header: React.FC = () => {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Check if current page is login or register to hide header
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  
  if (isAuthPage) {
    return null; // Don't show header on login/register pages
  }

  return (
    <AppBar 
      position="static" 
      elevation={0}
      sx={{ 
        background: `linear-gradient(135deg, ${designTokens.colors.primary[600]} 0%, ${designTokens.colors.primary[700]} 50%, ${designTokens.colors.primary[800]} 100%)`,
        borderBottom: `1px solid ${designTokens.colors.primary[500]}`,
        boxShadow: designTokens.shadows.sm,
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ px: 0, py: designTokens.spacing[2] }}>
          {/* Logo and Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: designTokens.spacing[1], sm: designTokens.spacing[2] },
                p: { xs: designTokens.spacing[1], sm: designTokens.spacing[2] },
                borderRadius: designTokens.borderRadius.lg,
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Agriculture sx={{ fontSize: { xs: 24, sm: 32 }, color: designTokens.colors.primary[200] }} />
              <Box>
                <Typography 
                  variant="h6" 
                  component="div" 
                  sx={{ 
                    fontWeight: designTokens.typography.fontWeight.bold,
                    fontSize: { xs: designTokens.typography.fontSize.lg, sm: designTokens.typography.fontSize.xl },
                    lineHeight: designTokens.typography.lineHeight.tight,
                    color: 'white',
                  }}
                >
                  🌱 PRAGATI.AI
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    opacity: 0.9,
                    fontSize: { xs: designTokens.typography.fontSize.xs, sm: designTokens.typography.fontSize.sm },
                    display: { xs: 'none', sm: 'flex' },
                    alignItems: 'center',
                    gap: designTokens.spacing[1],
                    color: designTokens.colors.primary[100],
                  }}
                >
                  <Agriculture sx={{ fontSize: 12 }} />
                  Intelligent Agricultural Advisory
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Navigation */}
          {isMobile ? (
            <>
              <IconButton
                color="inherit"
                onClick={handleMenuOpen}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.1)',
                  borderRadius: 2,
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
                }}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                PaperProps={{
                  sx: {
                    mt: 1,
                    background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 50%, #388E3C 100%)',
                    color: 'white',
                    '& .MuiMenuItem-root': {
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.1)'
                      }
                    }
                  }
                }}
              >
                <MenuItem
                  component={Link}
                  to="/"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5
                  }}
                >
                  <Home sx={{ fontSize: 20 }} />
                  Home
                </MenuItem>
                <MenuItem
                  component={Link}
                  to="/crop-calendar"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/crop-calendar' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5
                  }}
                >
                  <CalendarToday sx={{ fontSize: 20 }} />
                  Calendar
                </MenuItem>
                <MenuItem
                  component={Link}
                  to="/weather"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/weather' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5
                  }}
                >
                  <Cloud sx={{ fontSize: 20 }} />
                  Weather
                </MenuItem>
                <MenuItem
                  component={Link}
                  to="/sos-emergency"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/sos-emergency' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5,
                    color: '#FF5252'
                  }}
                >
                  <Emergency sx={{ fontSize: 20 }} />
                  Emergency
                </MenuItem>
                <MenuItem
                  component={Link}
                  to="/login"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/login' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5
                  }}
                >
                  <Login sx={{ fontSize: 20 }} />
                  Login
                </MenuItem>
                <MenuItem
                  component={Link}
                  to="/register"
                  onClick={handleMenuClose}
                  sx={{
                    bgcolor: location.pathname === '/register' ? 'rgba(255,255,255,0.2)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 3,
                    py: 1.5
                  }}
                >
                  <PersonAdd sx={{ fontSize: 20 }} />
                  Register
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button
                component={Link}
                to="/"
                color="inherit"
                startIcon={<Home />}
                sx={{
                  bgcolor: location.pathname === '/' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  border: location.pathname === '/' ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Home
              </Button>
              <Button
                component={Link}
                to="/crop-calendar"
                color="inherit"
                startIcon={<CalendarToday />}
                sx={{
                  bgcolor: location.pathname === '/crop-calendar' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  border: location.pathname === '/crop-calendar' ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Calendar
              </Button>
              <Button
                component={Link}
                to="/weather"
                color="inherit"
                startIcon={<Cloud />}
                sx={{
                  bgcolor: location.pathname === '/weather' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  border: location.pathname === '/weather' ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                  '&:hover': { 
                    bgcolor: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Weather
              </Button>
              <IconButton
                component={Link}
                to="/sos-emergency"
                size="small"
                sx={{
                  bgcolor: '#D32F2F',
                  color: 'white',
                  borderRadius: 2,
                  ml: 1,
                  '&:hover': { 
                    bgcolor: '#B71C1C',
                    transform: 'scale(1.05)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <Emergency sx={{ fontSize: 18 }} />
              </IconButton>

              {/* Desktop Auth Buttons */}
              <Box sx={{ display: 'flex', gap: 1, ml: 2 }}>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  startIcon={<Login />}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.3)',
                    color: 'white',
                    borderRadius: 2,
                    px: 2,
                    py: 0.5,
                    fontSize: '0.875rem',
                    '&:hover': {
                      borderColor: 'rgba(255,255,255,0.5)',
                      bgcolor: 'rgba(255,255,255,0.1)'
                    }
                  }}
                >
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  startIcon={<PersonAdd />}
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    borderRadius: 2,
                    px: 2,
                    py: 0.5,
                    fontSize: '0.875rem',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.3)'
                    }
                  }}
                >
                  Register
                </Button>
              </Box>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
