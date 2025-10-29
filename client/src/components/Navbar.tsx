import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Container, 
  Box, 
  IconButton, 
  Menu, 
  MenuItem,
  Avatar,
  Chip,
  useMediaQuery,
  useTheme,
  Divider
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LoginIcon from '@mui/icons-material/Login';
import { useWeb3 } from '../context/Web3Context';
import { supabase } from '../utils/supabase';

const Navbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { account, userRole, logout, userData } = useWeb3();
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState<null | HTMLElement>(null);
  
  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };
  
  const handleOpenMobileMenu = (event: React.MouseEvent<HTMLElement>) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuAnchor(null);
  };
  
  const handleLogout = () => {
    logout();
    handleCloseMenu();
    navigate('/');
  };
  
  const handleNavigate = (path: string) => {
    navigate(path);
    handleCloseMenu();
    handleCloseMobileMenu();
  };
  
  const getRoleColor = () => {
    switch (userRole) {
      case 'patient':
        return 'primary';
      case 'therapist':
        return 'secondary';
      case 'admin':
        return 'info';
      default:
        return 'default';
    }
  };

  const handleLogoutClick = async () => {
    try {
      // Clear Supabase session if you're using auth
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear Web3 context
      logout();
      
      // Navigate to home
      navigate('/');
      
      // Close any open menus
      handleCloseMenu();
      handleCloseMobileMenu();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AppBar position="static" sx={{ mb: 2, borderRadius: { xs: 0, sm: '0 0 16px 16px' } }}>
      <Container>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography 
              variant="h6" 
              component={RouterLink} 
              to="/" 
              sx={{ 
                flexGrow: 1, 
                textDecoration: 'none', 
                color: 'inherit',
                display: 'flex',
                alignItems: 'center',
                fontWeight: 'bold'
              }}
            >
              <LocalHospitalIcon sx={{ mr: 1 }} />
              Mental Health Care
            </Typography>
          </Box>
          
          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Button 
                color="inherit" 
                component={RouterLink} 
                to="/"
                startIcon={<HomeIcon />}
              >
                Home
              </Button>
              
              {userRole === 'none' && (
                <>
                  <Button 
                    color="inherit" 
                    component={RouterLink} 
                    to="/login"
                    startIcon={<LoginIcon />}
                    sx={{ mr: 1 }}
                  >
                    Login
                  </Button>
                  <Button 
                    color="inherit" 
                    component={RouterLink} 
                    to="/register"
                    startIcon={<AppRegistrationIcon />}
                  >
                    Register
                  </Button>
                </>
              )}
              
              {userRole === 'patient' && (
                <Button 
                  color="inherit" 
                  component={RouterLink} 
                  to="/patient"
                  startIcon={<PersonIcon />}
                >
                  Dashboard
                </Button>
              )}

              {userRole !== 'none' && (
                <Button 
                  color="inherit" 
                  onClick={handleLogoutClick}
                  startIcon={<LogoutIcon />}
                >
                  Logout
                </Button>
              )}
              
              {userRole === 'therapist' && (
                <Button 
                  color="inherit" 
                  component={RouterLink} 
                  to="/therapist"
                  startIcon={<MedicalServicesIcon />}
                >
                  Dashboard
                </Button>
              )}
              
              {userRole === 'admin' && (
                <Button 
                  color="inherit" 
                  component={RouterLink} 
                  to="/admin"
                  startIcon={<AdminPanelSettingsIcon />}
                >
                  Admin Panel
                </Button>
              )}
              
              {account ? (
                <Box sx={{ ml: 2, display: 'flex', alignItems: 'center' }}>
                  <Chip
                    avatar={<Avatar>{userData?.name?.charAt(0) || 'U'}</Avatar>}
                    label={userData?.name || 'Connected'}
                    variant="outlined"
                    color={getRoleColor()}
                    onClick={handleOpenMenu}
                    sx={{ 
                      color: 'white',
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      cursor: 'pointer',
                      '& .MuiChip-avatar': { bgcolor: 'rgba(255, 255, 255, 0.2)' }
                    }}
                  />
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCloseMenu}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                  >
                    <MenuItem sx={{ color: 'text.secondary', pointerEvents: 'none' }}>
                      <Typography variant="body2" sx={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                        {`${account.slice(0, 6)}...${account.slice(-4)}`}
                      </Typography>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => handleNavigate('/')}>
                      <HomeIcon fontSize="small" sx={{ mr: 1 }} /> Home
                    </MenuItem>
                    {userRole !== 'none' && (
                      <MenuItem onClick={handleLogout}>
                        <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Logout
                      </MenuItem>
                    )}
                  </Menu>
                </Box>
              ) : (
                <Button 
                  variant="outlined" 
                  color="inherit" 
                  onClick={() => navigate('/')}
                  startIcon={<AccountCircleIcon />}
                >
                  Connect
                </Button>
              )}
            </Box>
          )}
          
          {/* Mobile Menu Button */}
          {isMobile && (
            <>
              <IconButton
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={handleOpenMobileMenu}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={mobileMenuAnchor}
                open={Boolean(mobileMenuAnchor)}
                onClose={handleCloseMobileMenu}
              >
                <MenuItem onClick={() => handleNavigate('/')}>
                  <HomeIcon fontSize="small" sx={{ mr: 1 }} /> Home
                </MenuItem>
                
                {userRole === 'none' && (
                  <MenuItem onClick={() => handleNavigate('/register')}>
                    <AppRegistrationIcon fontSize="small" sx={{ mr: 1 }} /> Register
                  </MenuItem>
                )}
                
                {userRole === 'patient' && (
                  <MenuItem onClick={() => handleNavigate('/patient')}>
                    <PersonIcon fontSize="small" sx={{ mr: 1 }} /> Patient Dashboard
                  </MenuItem>
                )}
                
                {userRole === 'therapist' && (
                  <MenuItem onClick={() => handleNavigate('/therapist')}>
                    <MedicalServicesIcon fontSize="small" sx={{ mr: 1 }} /> Therapist Dashboard
                  </MenuItem>
                )}
                
                {userRole === 'admin' && (
                  <MenuItem onClick={() => handleNavigate('/admin')}>
                    <AdminPanelSettingsIcon fontSize="small" sx={{ mr: 1 }} /> Admin Panel
                  </MenuItem>
                )}
                
                {account && userRole !== 'none' && (
                  <MenuItem onClick={handleLogout}>
                    <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Logout
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;