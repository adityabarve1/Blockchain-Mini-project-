import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Home from './components/Home';
import PatientDashboard from './components/PatientDashboard';
import TherapistDashboard from './components/TherapistDashboard';
import AdminDashboard from './components/AdminDashboard';
import Registration from './components/Registration';
import Login from './components/Login';
import AppointmentScheduling from './components/AppointmentScheduling';
import RoleBasedRedirect from './components/RoleBasedRedirect';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#4791db',
      dark: '#115293',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    info: {
      main: '#0288d1',
      light: '#03a9f4',
      dark: '#01579b',
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 500,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          textTransform: 'none',
          fontWeight: 500,
        },
        contained: {
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/patient" 
              element={
                <RoleBasedRedirect allowedRoles={['patient']}>
                  <PatientDashboard />
                </RoleBasedRedirect>
              }
            />
            <Route 
              path="/therapist"
              element={
                <RoleBasedRedirect allowedRoles={['therapist']}>
                  <TherapistDashboard />
                </RoleBasedRedirect>
              }
            />
            <Route 
              path="/admin" 
              element={
                <RoleBasedRedirect allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleBasedRedirect>
              }
            />
            <Route 
              path="/register" 
              element={
                <RoleBasedRedirect allowedRoles={['none']}>
                  <Registration />
                </RoleBasedRedirect>
              } 
            />
            <Route 
              path="/login" 
              element={
                <RoleBasedRedirect allowedRoles={['none']}>
                  <Login />
                </RoleBasedRedirect>
              } 
            />
            <Route 
              path="/schedule-appointment" 
              element={
                <RoleBasedRedirect allowedRoles={['patient']}>
                  <AppointmentScheduling />
                </RoleBasedRedirect>
              }
            />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
