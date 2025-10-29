import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Avatar,
  Link
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import LoginIcon from '@mui/icons-material/Login';
import { supabase } from '../utils/supabase';

interface LoginFormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { contract, account, refreshUserData, userRole } = useWeb3();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Check if user already has a role and redirect accordingly
  // But don't redirect if they're in the middle of logging in
  useEffect(() => {
    if (userRole !== 'none' && !isLoggingIn) {
      console.log('User already has role:', userRole, '- redirecting');
      if (userRole === 'patient') navigate('/patient');
      else if (userRole === 'therapist') navigate('/therapist');
      else if (userRole === 'admin') navigate('/admin');
    }
  }, [userRole, navigate, isLoggingIn]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setIsLoggingIn(true);

    try {
      if (!contract || !account) {
        throw new Error('Please connect your MetaMask wallet');
      }

      console.log('=== Login Attempt ===');
      console.log('Connected account:', account);
      console.log('Email (raw):', formData.email);
      console.log('Email (lowercase):', formData.email.toLowerCase());
      console.log('Email (trimmed lowercase):', formData.email.trim().toLowerCase());

      // First verify password in user_auth
      const { data: authData, error: authError } = await supabase
        .from('user_auth')
        .select('*')
        .eq('email', formData.email.trim().toLowerCase())
        .maybeSingle();

      console.log('Auth query result:', { 
        found: !!authData, 
        error: authError,
        data: authData 
      });

      if (authError) {
        console.error('Auth error:', authError);
        throw new Error('Authentication failed: ' + authError.message);
      }

      if (!authData) {
        console.log('No user found with this email in user_auth table');
        
        // Check if user exists in user_profiles
        const { data: profileCheck } = await supabase
          .from('user_profiles')
          .select('email, ethereum_address')
          .eq('email', formData.email.trim().toLowerCase())
          .maybeSingle();
        
        console.log('Profile check:', profileCheck);
        
        if (profileCheck) {
          // Try to show what might be wrong
          const { data: allAuthEmails } = await supabase
            .from('user_auth')
            .select('email')
            .limit(10);
          
          console.log('Emails in user_auth table:', allAuthEmails);
          console.log('Looking for email:', formData.email.trim().toLowerCase());
          
          throw new Error('Account exists but no authentication record found. Email in user_profiles: "' + profileCheck.email + '". Please check if emails match exactly in both tables.');
        }
        
        throw new Error('Invalid email or password');
      }

      // Verify the password matches
      console.log('Comparing passwords...');
      console.log('Stored password:', authData.password);
      console.log('Entered password:', formData.password);
      
      if (authData.password !== formData.password) {
        console.log('Password mismatch');
        throw new Error('Invalid email or password');
      }
      
      console.log('✓ Password verified');

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', formData.email.toLowerCase())
        .maybeSingle();

      console.log('Profile query result:', { found: !!profile, error: profileError });

      if (profileError || !profile) {
        console.error('Profile error:', profileError);
        throw new Error('Could not retrieve user profile');
      }

      // Verify blockchain registration
      if (!profile.ethereum_address) {
        throw new Error('No Ethereum address associated with this account');
      }

      console.log('Registered address:', profile.ethereum_address);
      console.log('Current account:', account);

      if (profile.ethereum_address.toLowerCase() !== account.toLowerCase()) {
        throw new Error(
          `Please connect with the correct MetaMask account.\n` +
          `Registered address: ${profile.ethereum_address}\n` +
          `Current account: ${account}`
        );
      }

      console.log('✓ Account matches registered address');
      console.log('Checking blockchain role...');
      
      let blockchainRole: any;
      try {
        blockchainRole = await contract.methods.getUserRole(profile.ethereum_address).call();
        console.log('Blockchain role:', blockchainRole);

        const roleStr = String(blockchainRole);
        if (roleStr === '0') {
          throw new Error('Account not registered on blockchain. Please complete registration first.');
        }
        
        console.log('✓ Blockchain role verified:', roleStr);
      } catch (error) {
        console.error('Contract call error:', error);
        throw new Error('Failed to verify blockchain registration. Please make sure you are connected to the correct network.');
      }

      // Update user data and redirect
      await refreshUserData();

      const roleStr = String(blockchainRole);
      if (roleStr === '1') {
        navigate('/patient');
      } else if (roleStr === '2') {
        navigate('/therapist');
      } else if (roleStr === '3') {
        navigate('/admin');
      } else {
        throw new Error('Invalid role returned from blockchain');
      }

    } catch (err) {
      console.error('Login error:', err);
      setError(err instanceof Error ? err.message : 'Failed to login');
    } finally {
      setLoading(false);
      setIsLoggingIn(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 4, borderRadius: '16px' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 56, height: 56 }}>
            <LoginIcon fontSize="large" />
          </Avatar>
          <Typography component="h1" variant="h5" sx={{ mt: 2 }}>
            Login
          </Typography>
        </Box>

        <Box sx={{ mt: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          {/* Email and Password Form */}
          <Box component="form" onSubmit={handleLogin} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={formData.email}
              onChange={handleInputChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleInputChange}
            />
            
            <Typography variant="body1" sx={{ mb: 2, mt: 2, textAlign: 'center' }}>
              {account ? (
                `Connected MetaMask Address: ${account}`
              ) : (
                <span style={{ color: 'red' }}>Please connect your MetaMask wallet</span>
              )}
            </Typography>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || !account}
              sx={{ mt: 3, mb: 2 }}
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </Button>
          </Box>
        </Box>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="body2">
            Don't have an account?{' '}
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate('/register')}
            >
              Register here
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;