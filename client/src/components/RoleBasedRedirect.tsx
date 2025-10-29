import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { CircularProgress, Box, Typography } from '@mui/material';

// This component redirects users based on their role
// Use it in components where you want to enforce access control

const RoleBasedRedirect: React.FC<{ 
  allowedRoles?: string[], 
  redirectTo?: string,
  children?: React.ReactNode 
}> = ({ 
  allowedRoles = [], 
  redirectTo = '/',
  children 
}) => {
  const navigate = useNavigate();
  const { userRole, loading } = useWeb3();
  
  useEffect(() => {
    // If not loading and user has a role
    if (!loading && userRole !== 'none') {
      // If we have allowed roles specified and the user's role is not in the allowed list
      if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
        // Redirect user to their appropriate dashboard
        if (userRole === 'patient') {
          navigate('/patient');
        } else if (userRole === 'therapist') {
          navigate('/therapist');
        } else if (userRole === 'admin') {
          navigate('/admin');
        } else {
          navigate(redirectTo);
        }
      }
    }
  }, [userRole, loading, allowedRoles, redirectTo, navigate]);
  
  // If we're loading, show a spinner
  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 5 }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading...
        </Typography>
      </Box>
    );
  }
  
  // If user is allowed, render the children
  return <>{children}</>;
};

export default RoleBasedRedirect;