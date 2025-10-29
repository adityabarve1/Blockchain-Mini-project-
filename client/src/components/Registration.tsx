import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  Snackbar,
  CircularProgress,
  Card,
  CardContent,
  Avatar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';

type UserType = 'patient' | 'therapist';

const Registration = () => {
  const navigate = useNavigate();
  const { contract, account, userRole } = useWeb3();
  const [userType, setUserType] = useState<UserType>('patient');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: '',
    specialization: '',
    license: '',
    consultationFee: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [roleCheckMessage, setRoleCheckMessage] = useState('');
  
  // Check if user already has a role and redirect accordingly
  useEffect(() => {
    if (userRole !== 'none') {
      let message = '';
      let redirectPath = '/';
      
      if (userRole === 'patient') {
        message = 'You are already registered as a Patient. Redirecting to your dashboard...';
        redirectPath = '/patient';
      } else if (userRole === 'therapist') {
        message = 'You are already registered as a Therapist. Redirecting to your dashboard...';
        redirectPath = '/therapist';
      } else if (userRole === 'admin') {
        message = 'This is the Admin account. Admins cannot register as patients or therapists. Redirecting to admin dashboard...';
        redirectPath = '/admin';
      }
      
      setRoleCheckMessage(message);
      
      // Redirect after a short delay to show the message
      setTimeout(() => {
        navigate(redirectPath);
      }, 2000);
    }
  }, [userRole, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      if (!contract || !account) {
        throw new Error('Please connect to MetaMask');
      }

      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('email', formData.email)
        .maybeSingle();

      if (existingUser) {
        throw new Error('Email already registered. Please login instead.');
      }

      // Check if address already has a role on blockchain
      try {
        const currentRole: any = await contract.methods.getUserRole(account).call();
        const roleNum = Number(currentRole);
        
        if (roleNum === 1) {
          throw new Error('This MetaMask address is already registered as a Patient. Please use a different account or login.');
        } else if (roleNum === 2) {
          throw new Error('This MetaMask address is already registered as a Therapist. Please use a different account or login.');
        } else if (roleNum === 3) {
          throw new Error('This MetaMask address is registered as Admin. Please use a different account.');
        }
      } catch (roleCheckError: any) {
        // If getUserRole doesn't exist on contract, contract needs to be redeployed
        if (roleCheckError.message.includes('getUserRole')) {
          throw new Error('Contract is outdated. Please contact administrator to redeploy the updated contract.');
        }
        // If it's one of our custom errors, re-throw it
        if (roleCheckError.message.includes('already registered') || roleCheckError.message.includes('registered as')) {
          throw roleCheckError;
        }
        // Otherwise, continue (role check failed for other reason, but let registration attempt)
      }

      // Register in smart contract first
      console.log('Attempting blockchain registration...', { userType, account });
      setError('Please approve the transaction in MetaMask and wait for blockchain confirmation. This may take 1-5 minutes on Sepolia testnet...');
      
      try {
        if (userType === 'patient') {
          const receipt = await contract.methods
            .registerPatient(formData.name, parseInt(formData.age), formData.gender)
            .send({ from: account });
          console.log('Blockchain registration successful:', receipt);
        } else {
          const receipt = await contract.methods
            .registerTherapist(
              formData.name,
              formData.specialization,
              formData.license,
              formData.consultationFee
            )
            .send({ from: account });
          console.log('Blockchain registration successful:', receipt);
        }
      } catch (txError: any) {
        console.error('Blockchain transaction error:', txError);
        
        // Check if it's a timeout error
        if (txError.message && txError.message.includes('not mined within')) {
          throw new Error(
            'Transaction is taking longer than expected. ' +
            'Please check MetaMask Activity tab - the transaction might still be pending. ' +
            'If it confirms later, you can proceed with login. ' +
            'If it fails, please try registering again.'
          );
        }
        
        throw txError;
      }
      
      setError('Blockchain registration confirmed! Saving to database...');

      // Store user auth details
      const { error: authError } = await supabase
        .from('user_auth')
        .insert([{
          email: formData.email,
          password: formData.password, // Note: In production, use proper password hashing
        }]);

      if (authError) throw authError;

      // Store user profile
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([{
          name: formData.name,
          email: formData.email,
          role: userType,
          ethereum_address: account.toLowerCase(),
          ...(userType === 'patient' 
            ? { age: parseInt(formData.age), gender: formData.gender }
            : { 
                specialization: formData.specialization,
                license: formData.license,
                consultation_fee: formData.consultationFee,
              }
          ),
        }]);

      if (profileError) throw profileError;

      setSuccessMessage(`Registration successful! Welcome, ${formData.name}!${
        userType === 'therapist' ? ' Please wait for admin verification.' : ''
      }`);
      setSuccess(true);
      
      // Navigate to appropriate dashboard
      navigate(userType === 'patient' ? '/patient' : '/therapist');
      
      // Reset form after successful registration
      setFormData({
        name: '',
        email: '',
        password: '',
        age: '',
        gender: '',
        specialization: '',
        license: '',
        consultationFee: '',
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      
      // Extract meaningful error message
      let errorMessage = err.message || 'Registration failed';
      
      // Check for specific revert reasons
      if (errorMessage.includes('Patient already registered')) {
        errorMessage = 'This address is already registered as a patient. Please use a different MetaMask account.';
      } else if (errorMessage.includes('Therapist already registered')) {
        errorMessage = 'This address is already registered as a therapist. Please use a different MetaMask account.';
      } else if (errorMessage.includes('Address already has a role')) {
        errorMessage = 'This address is already registered with a role. Please use a different MetaMask account or contact support.';
      } else if (errorMessage.includes('reverted')) {
        errorMessage = 'Transaction failed. This address may already be registered. Please try a different MetaMask account or check the console for details.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      {roleCheckMessage ? (
        <Card sx={{ mt: 4, p: 3, textAlign: 'center' }}>
          <CardContent>
            <Alert severity={userRole === 'admin' ? 'warning' : 'info'} sx={{ mb: 2 }}>
              {roleCheckMessage}
            </Alert>
            <CircularProgress sx={{ mt: 2 }} />
            <Typography variant="body2" sx={{ mt: 2 }}>
              Redirecting in 2 seconds...
            </Typography>
          </CardContent>
        </Card>
      ) : success ? (
        <Card sx={{ mt: 4, p: 2, textAlign: 'center' }}>
          <CardContent>
            <Avatar
              sx={{
                margin: '0 auto',
                bgcolor: 'success.main',
                width: 60,
                height: 60,
              }}
            >
              {userType === 'patient' ? <PersonAddIcon fontSize="large" /> : <MedicalServicesIcon fontSize="large" />}
            </Avatar>
            <Typography variant="h4" gutterBottom sx={{ mt: 2 }}>
              Registration Successful!
            </Typography>
            <Alert severity="success" sx={{ my: 2 }}>
              {successMessage}
            </Alert>
            <Button 
              variant="contained" 
              color="primary"
              onClick={() => navigate(userType === 'patient' ? '/patient' : '/therapist')}
            >
              Go to Dashboard Now
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Paper elevation={3} sx={{ p: 4, mt: 4, borderRadius: '16px', maxWidth: '600px', mx: 'auto' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <Avatar
              sx={{
                bgcolor: userType === 'patient' ? 'primary.main' : 'secondary.main',
                width: 56,
                height: 56,
                mb: 2
              }}
            >
              {userType === 'patient' ? <PersonAddIcon /> : <MedicalServicesIcon />}
            </Avatar>
            <Typography variant="h4" component="h1" gutterBottom>
              Registration
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center">
              Join our secure blockchain-based mental healthcare platform
            </Typography>
          </Box>

          <FormControl component="fieldset" sx={{ mb: 3, width: '100%', display: 'flex', alignItems: 'center' }}>
            <FormLabel component="legend">Register as</FormLabel>
            <RadioGroup
              row
              value={userType}
              onChange={(e) => setUserType(e.target.value as UserType)}
            >
              <FormControlLabel value="patient" control={<Radio />} label="Patient" />
              <FormControlLabel
                value="therapist"
                control={<Radio />}
                label="Therapist"
              />
            </RadioGroup>
          </FormControl>

          <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            margin="normal"
            required
          />

          {userType === 'patient' && (
            <>
              <TextField
                fullWidth
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                margin="normal"
                required
              />
            </>
          )}

          {userType === 'therapist' && (
            <>
              <TextField
                fullWidth
                label="Specialization"
                name="specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="License Number"
                name="license"
                value={formData.license}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Consultation Fee (ETH)"
                name="consultationFee"
                type="number"
                value={formData.consultationFee}
                onChange={handleInputChange}
                margin="normal"
                required
              />
            </>
          )}

          {error && (
            <Typography color="error" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </Box>
      </Paper>
      )}
      
      <Snackbar 
        open={!!error} 
        autoHideDuration={6000} 
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Registration;