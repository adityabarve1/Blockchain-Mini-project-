import React from 'react';
import { 
  Grid as MuiGrid, 
  Container, 
  Typography, 
  Paper, 
  Box, 
  Button, 
  Card,
  CardContent,
  Stack,
  Divider,
  useTheme,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MetaMaskConnector from './MetaMaskConnector';
import { useWeb3 } from '../context/Web3Context';
import SecurityIcon from '@mui/icons-material/Security';
import PeopleIcon from '@mui/icons-material/People';
import EventNoteIcon from '@mui/icons-material/EventNote';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockIcon from '@mui/icons-material/Lock';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

const Grid = MuiGrid as any; // Type assertion to fix the TypeScript error

const Home = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { userRole } = useWeb3();
  
  // Determine where to redirect based on role
  const handleGetStarted = () => {
    if (userRole === 'none') {
      navigate('/register');
    } else if (userRole === 'patient') {
      navigate('/patient');
    } else if (userRole === 'therapist') {
      navigate('/therapist');
    } else if (userRole === 'admin') {
      navigate('/admin');
    }
  };
  
  return (
    <Box>
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
          color: 'white',
          py: 8,
          borderRadius: { xs: 0, sm: '0 0 50px 50px' }
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
                Mental Health Care
              </Typography>
              <Typography variant="h5" sx={{ mb: 4, fontWeight: 'normal' }}>
                Secure blockchain-based platform for mental healthcare records and appointments
              </Typography>
              <Stack direction="row" spacing={2}>
                {userRole === 'none' ? (
                  <>
                    <Button 
                      variant="contained" 
                      size="large"
                      onClick={() => navigate('/register')}
                      sx={{ 
                        bgcolor: 'white', 
                        color: 'primary.main',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                        px: 4,
                        py: 1,
                        fontSize: '1.1rem'
                      }}
                    >
                      Register Now
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="large"
                      onClick={() => navigate('/login')}
                      sx={{ 
                        borderColor: 'white',
                        color: 'white',
                        '&:hover': { borderColor: 'rgba(255,255,255,0.9)', bgcolor: 'rgba(255,255,255,0.1)' },
                        px: 4,
                        py: 1,
                        fontSize: '1.1rem'
                      }}
                    >
                      Login
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="contained" 
                    size="large"
                    color="secondary"
                    onClick={handleGetStarted}
                    sx={{ 
                      bgcolor: 'white', 
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                      px: 4,
                      py: 1,
                      fontSize: '1.1rem'
                    }}
                  >
                    Go to Dashboard
                  </Button>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <HealthAndSafetyIcon sx={{ fontSize: 240, opacity: 0.8 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      {/* MetaMask Connection Component */}
      <Container maxWidth="lg" sx={{ mt: -4 }}>
        <Paper elevation={3} sx={{ borderRadius: '16px', overflow: 'hidden' }}>
          <MetaMaskConnector />
        </Paper>
      </Container>
      
      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mt: 8 }}>
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h3" component="h2" gutterBottom>
            Blockchain-Powered Healthcare
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto' }}>
            Our platform combines the security of blockchain with the accessibility of modern web applications
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', borderRadius: '16px', boxShadow: 3 }}>
              <Box sx={{ bgcolor: 'primary.main', py: 2, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold' }}>
                  For Patients
                </Typography>
              </Box>
              <CardContent sx={{ px: 4, py: 3 }}>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <SecurityIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Secure and private mental health records" 
                      secondary="Your data is encrypted and stored on the blockchain"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <PeopleIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Connect with verified therapists" 
                      secondary="All therapists are verified by our admin team"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <EventNoteIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Schedule appointments online" 
                      secondary="Book and manage appointments with your therapist"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <LockIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Control access to your medical information" 
                      secondary="You decide which therapists can access your records"
                    />
                  </ListItem>
                </List>
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    size="large"
                    onClick={() => navigate('/register')}
                    disabled={userRole !== 'none'}
                  >
                    {userRole === 'patient' ? 'View Dashboard' : 'Register as Patient'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', borderRadius: '16px', boxShadow: 3 }}>
              <Box sx={{ bgcolor: 'secondary.main', py: 2, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold' }}>
                  For Therapists
                </Typography>
              </Box>
              <CardContent sx={{ px: 4, py: 3 }}>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <ReceiptLongIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Manage patient records securely" 
                      secondary="Create and access patient records with blockchain security"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <EventNoteIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Handle appointments efficiently" 
                      secondary="Manage your schedule and appointment confirmations"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <SecurityIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Maintain patient privacy" 
                      secondary="Access only to authorized patient records"
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                  <ListItem>
                    <ListItemIcon>
                      <VerifiedUserIcon color="secondary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Professional verification system" 
                      secondary="Get verified to build patient trust"
                    />
                  </ListItem>
                </List>
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Button 
                    variant="contained" 
                    color="secondary" 
                    size="large"
                    onClick={() => navigate('/register')}
                    disabled={userRole !== 'none'}
                  >
                    {userRole === 'therapist' ? 'View Dashboard' : 'Register as Therapist'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
      
      {/* Benefits Section */}
      <Container maxWidth="lg" sx={{ my: 10 }}>
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h3" component="h2" gutterBottom>
            Why Choose Our Platform
          </Typography>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'primary.light', width: 80, height: 80, mx: 'auto', mb: 2 }}>
                <SecurityIcon fontSize="large" />
              </Avatar>
              <Typography variant="h5" gutterBottom>Security</Typography>
              <Typography variant="body1" color="text.secondary">
                Military-grade encryption and blockchain technology ensures your data remains private and tamper-proof
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'secondary.light', width: 80, height: 80, mx: 'auto', mb: 2 }}>
                <PeopleIcon fontSize="large" />
              </Avatar>
              <Typography variant="h5" gutterBottom>Trust</Typography>
              <Typography variant="body1" color="text.secondary">
                Verified therapists and transparent record-keeping builds a foundation of trust for all users
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 3 }}>
              <Avatar sx={{ bgcolor: 'info.light', width: 80, height: 80, mx: 'auto', mb: 2 }}>
                <CheckCircleIcon fontSize="large" />
              </Avatar>
              <Typography variant="h5" gutterBottom>Convenience</Typography>
              <Typography variant="body1" color="text.secondary">
                Easy-to-use interface with anywhere, anytime access to your mental health information
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>
      
      {/* Call to Action */}
      <Box 
        sx={{ 
          bgcolor: 'primary.dark',
          color: 'white',
          py: 8,
          textAlign: 'center',
          borderRadius: { xs: 0, sm: '50px 50px 0 0' },
          mt: 4
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h4" component="h2" gutterBottom>
            Ready to Get Started?
          </Typography>
          <Typography variant="body1" paragraph sx={{ mb: 4 }}>
            Join our platform today and experience the future of mental healthcare
          </Typography>
          <Button 
            variant="contained" 
            size="large"
            color="secondary"
            onClick={handleGetStarted}
            sx={{ 
              px: 6,
              py: 1.5,
              fontSize: '1.1rem'
            }}
          >
            {userRole === 'none' ? 'Register Now' : 'Go to Dashboard'}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;