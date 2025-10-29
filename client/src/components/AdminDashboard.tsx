import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Paper, 
  Grid as MuiGrid, 
  Button, 
  List, 
  ListItem, 
  ListItemText,
  Divider,
  Chip,
  Card,
  CardContent,
  Avatar,
  CircularProgress,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { supabase } from '../utils/supabase';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PendingIcon from '@mui/icons-material/Pending';
import PersonIcon from '@mui/icons-material/Person';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';

const Grid = MuiGrid as any; // Type assertion to fix the TypeScript error

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { web3, contract, account, loading, error, userRole } = useWeb3();
  
  const [pendingTherapists, setPendingTherapists] = useState<any[]>([]);
  const [verifiedTherapists, setVerifiedTherapists] = useState<any[]>([]);
  const [stats, setStats] = useState({
    patientCount: 0,
    therapistCount: 0,
    recordCount: 0
  });
  const [fetchingData, setFetchingData] = useState(false);
  const [dataError, setDataError] = useState('');

  // Verify a therapist
  const verifyTherapist = async (therapistAddress: string) => {
    if (!contract || !account) return;
    
    try {
      await contract.methods.verifyTherapist(therapistAddress).send({ from: account });
      
      // Update therapist lists
      setPendingTherapists(pendingTherapists.filter(t => 
        t.address.toLowerCase() !== therapistAddress.toLowerCase()
      ));
      
      // Fetch data again to update the verified therapists list
      fetchAdminData();
      
      alert("Therapist verified successfully!");
    } catch (err: any) {
      console.error("Error verifying therapist:", err);
      setDataError(err.message);
    }
  };

  // Fetch admin dashboard data
  const fetchAdminData = useCallback(async () => {
    if (!contract || !account || userRole !== 'admin') return;
    
    setFetchingData(true);
    setDataError('');
    
    try {
      console.log('=== Fetching Admin Dashboard Data ===');
      
      let pending: any[] = [];
      let verified: any[] = [];
      let patientCount = 0;
      let therapistCount = 0;
      
      // Get all users from Supabase (more efficient than scanning blockchain)
      const { data: users, error: usersError } = await supabase
        .from('user_profiles')
        .select('ethereum_address, role, name, specialization, license');
      
      console.log('Users from Supabase:', users);
      console.log('Supabase error (if any):', usersError);
      
      if (usersError) {
        console.error('Error fetching users:', usersError);
        throw new Error('Failed to fetch users from database: ' + usersError.message);
      }
      
      if (!users || users.length === 0) {
        console.warn('⚠️ No users found in Supabase user_profiles table');
        console.warn('This could mean:');
        console.warn('1. No users have registered yet');
        console.warn('2. Registration didn\'t save to Supabase');
        console.warn('3. RLS policies are blocking access');
        console.warn('4. Check Supabase Dashboard → Table Editor → user_profiles');
      }
      
      if (users && users.length > 0) {
        // Check each user's blockchain status
        for (const user of users) {
          try {
            if (user.role === 'patient') {
              const patient: any = await contract.methods.patients(user.ethereum_address).call();
              if (patient && patient.isRegistered) {
                patientCount++;
              }
            } else if (user.role === 'therapist') {
              const therapist: any = await contract.methods.therapists(user.ethereum_address).call();
              console.log('Therapist blockchain data for', user.ethereum_address, ':', therapist);
              
              // Check if therapist exists on blockchain (has a name)
              const hasBlockchainRecord = therapist && therapist.name && therapist.name !== '';
              
              if (hasBlockchainRecord) {
                therapistCount++;
                
                const therapistData = {
                  address: user.ethereum_address,
                  name: therapist.name,
                  specialization: therapist.specialization,
                  license: therapist.license
                };
                
                if (therapist.isVerified) {
                  console.log('✓ Verified therapist:', therapistData.name);
                  verified.push(therapistData);
                } else {
                  console.log('⏳ Pending therapist:', therapistData.name);
                  pending.push(therapistData);
                }
              } else {
                console.log('⚠️ Therapist in Supabase but NOT on blockchain:', user.ethereum_address);
                console.log('   Name from Supabase:', user.name);
                
                // Therapist exists in Supabase but not registered on blockchain
                // This shouldn't happen if registration completed successfully
                // But we'll show them in pending with a note
                pending.push({
                  address: user.ethereum_address,
                  name: user.name + ' (⚠️ Not on blockchain)',
                  specialization: user.specialization || 'N/A',
                  license: user.license || 'N/A'
                });
              }
            }
          } catch (err) {
            console.error(`Error checking user ${user.ethereum_address}:`, err);
          }
        }
      }
      
      console.log('Pending therapists:', pending);
      console.log('Verified therapists:', verified);
      console.log('Stats:', { patientCount, therapistCount });
      
      // Note: recordCount is private in the contract, so we can't access it
      // We'll set it to 0 or you can count from Supabase if needed
      const recordCount = 0;
      
      setPendingTherapists(pending);
      setVerifiedTherapists(verified);
      setStats({
        patientCount,
        therapistCount,
        recordCount
      });
      
    } catch (err: any) {
      console.error("Error fetching admin data:", err);
      setDataError(err.message);
    } finally {
      setFetchingData(false);
    }
  }, [contract, account, userRole, web3]);
  
  // Fetch data on component mount
  useEffect(() => {
    if (contract && account && userRole === 'admin') {
      fetchAdminData();
    }
  }, [contract, account, userRole, fetchAdminData]);
  
  // Redirect if not admin
  useEffect(() => {
    if (!loading && userRole !== 'admin' && userRole !== 'none') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
          <AdminPanelSettingsIcon />
        </Avatar>
        <Typography variant="h4" component="h1">
          Admin Dashboard
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : error || !account ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error" paragraph>
            {error || "Please connect your wallet"}
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/')}>
            Return to Home
          </Button>
        </Paper>
      ) : userRole !== 'admin' ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: '16px', boxShadow: 3 }}>
          <Typography variant="h5" color="error" paragraph>
            Access Denied
          </Typography>
          <Typography variant="body1" paragraph>
            You are not authorized to access the admin dashboard. Only the contract administrator can access this page.
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/')}>
            Return to Home
          </Button>
        </Paper>
      ) : (
        <Box>
          {/* Admin Welcome Card */}
          <Card sx={{ mb: 4, borderRadius: '16px', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Admin Control Panel
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage therapist verifications and monitor platform statistics
              </Typography>
              <Chip 
                label="Administrator" 
                color="info" 
                sx={{ mt: 1 }} 
                icon={<AdminPanelSettingsIcon />}
              />
            </CardContent>
          </Card>

          <Grid container spacing={4}>
            {/* Platform Statistics */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, borderRadius: '12px' }}>
                <Typography variant="h6" gutterBottom>
                  Platform Statistics
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <Card 
                      sx={{ 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: 'primary.light',
                        color: 'white',
                        borderRadius: '12px',
                        boxShadow: 2
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 40, opacity: 0.8, mb: 1 }} />
                      <Typography variant="h4">{stats.patientCount}</Typography>
                      <Typography variant="subtitle1">Total Patients</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Card 
                      sx={{ 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: 'secondary.light',
                        color: 'white',
                        borderRadius: '12px',
                        boxShadow: 2
                      }}
                    >
                      <LocalHospitalIcon sx={{ fontSize: 40, opacity: 0.8, mb: 1 }} />
                      <Typography variant="h4">{stats.therapistCount}</Typography>
                      <Typography variant="subtitle1">Total Therapists</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Card 
                      sx={{ 
                        p: 2, 
                        textAlign: 'center',
                        bgcolor: 'info.light',
                        color: 'white',
                        borderRadius: '12px',
                        boxShadow: 2
                      }}
                    >
                      <FolderSpecialIcon sx={{ fontSize: 40, opacity: 0.8, mb: 1 }} />
                      <Typography variant="h4">{stats.recordCount}</Typography>
                      <Typography variant="subtitle1">Total Records</Typography>
                    </Card>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
            
            {/* Pending Therapist Verifications */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PendingIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Pending Therapist Verifications
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : dataError ? (
                  <Alert severity="error" sx={{ mb: 2 }}>{dataError}</Alert>
                ) : pendingTherapists.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No pending verifications
                    </Typography>
                  </Box>
                ) : (
                  <List>
                    {pendingTherapists.map((therapist, index) => (
                      <React.Fragment key={therapist.address}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText 
                            primary={therapist.name} 
                            secondary={
                              <>
                                <Typography component="span" variant="body2">
                                  License: {therapist.license} | Specialization: {therapist.specialization}
                                </Typography>
                                <br />
                                <Typography component="span" variant="body2">
                                  Address: {`${therapist.address.substring(0, 6)}...${therapist.address.substring(38)}`}
                                </Typography>
                              </>
                            }
                          />
                          <Button 
                            variant="contained" 
                            color="primary"
                            size="small"
                            onClick={() => verifyTherapist(therapist.address)}
                          >
                            Verify
                          </Button>
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
            
            {/* Verified Therapists */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <VerifiedUserIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Verified Therapists
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : verifiedTherapists.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No verified therapists yet
                    </Typography>
                  </Box>
                ) : (
                  <List>
                    {verifiedTherapists.map((therapist, index) => (
                      <React.Fragment key={therapist.address}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText 
                            primary={therapist.name} 
                            secondary={
                              <>
                                <Typography component="span" variant="body2">
                                  License: {therapist.license} | Specialization: {therapist.specialization}
                                </Typography>
                                <br />
                                <Typography component="span" variant="body2">
                                  Address: {`${therapist.address.substring(0, 6)}...${therapist.address.substring(38)}`}
                                </Typography>
                                <br />
                                <Chip 
                                  label="Verified" 
                                  size="small" 
                                  color="success" 
                                  icon={<VerifiedUserIcon fontSize="small" />}
                                  sx={{ mt: 0.5 }}
                                />
                              </>
                            }
                          />
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default AdminDashboard;