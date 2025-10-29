import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Paper, Grid as MuiGrid, Button, 
  List, ListItem, ListItemText, Avatar, Chip, Divider,
  Card, CardContent, CircularProgress, Alert 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import PersonIcon from '@mui/icons-material/Person';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import EventIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';

const Grid = MuiGrid as any; // Type assertion to fix the TypeScript error

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { contract, account, loading, userRole, userData } = useWeb3();
  
  const [patientRecords, setPatientRecords] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [therapists, setTherapists] = useState<any[]>([]);
  const [fetchingData, setFetchingData] = useState(false);
  const [dataError, setDataError] = useState('');

  // Fetch patient data from blockchain
  useEffect(() => {
    const fetchPatientData = async () => {
      if (!contract || !account || userRole !== 'patient' || !userData?.isRegistered) return;
      
      setFetchingData(true);
      setDataError('');
      
      try {
        // Fetch patient records
        const recordIds: any = await contract.methods.getPatientRecords(account).call({ from: account });
        
        if (Array.isArray(recordIds)) {
          const recordsPromises = recordIds.map(async (id: string) => {
            if (id === '0') return null; // Filter out empty entries
            const record: any = await contract.methods.records(id).call();
            return record;
          });
          
          const records = (await Promise.all(recordsPromises)).filter(Boolean);
          setPatientRecords(records);
        }
        
        // Fetch patient appointments
        const appointmentIds: any = await contract.methods.getPatientAppointments(account).call({ from: account });
        
        if (Array.isArray(appointmentIds)) {
          const appointmentsPromises = appointmentIds.map(async (id: string) => {
            if (id === '0') return null; // Filter out empty entries
            const appointment: any = await contract.methods.appointments(id).call();
            return appointment;
          });
          
          const patientAppointments = (await Promise.all(appointmentsPromises)).filter(Boolean);
          setAppointments(patientAppointments);
        }
        
        // Get patient data to find authorized therapists
        const patient: any = await contract.methods.patients(account).call();
        
        if (patient && Array.isArray(patient.authorizedTherapists)) {
          const therapistsPromises = patient.authorizedTherapists.map(async (address: string) => {
            const therapist: any = await contract.methods.therapists(address).call();
            return {
              address,
              ...therapist
            };
          });
          
          const authorizedTherapists = await Promise.all(therapistsPromises);
          setTherapists(authorizedTherapists);
        }
      } catch (err: any) {
        console.error("Error fetching patient data:", err);
        setDataError(err.message);
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchPatientData();
  }, [contract, account, userRole, userData?.isRegistered]);
  
  // Redirect to home if not a patient
  useEffect(() => {
    if (!loading && userRole !== 'patient' && userRole !== 'none') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  const authorizeTherapist = async (therapistAddress: string) => {
    if (!contract || !account) {
      alert('Please connect your wallet');
      return;
    }
    
    try {
      await contract.methods.authorizeTherapist(therapistAddress).send({ from: account });
      // Refresh data after successful authorization
      window.location.reload();
    } catch (err: any) {
      setDataError(err.message);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
          <PersonIcon />
        </Avatar>
        <Typography variant="h4" component="h1">
          Patient Dashboard
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : !account ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error" paragraph>
            Please connect your wallet to access the dashboard
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/')}>
            Connect Wallet
          </Button>
        </Paper>
      ) : (
        <Box>
          {/* Welcome Card */}
          <Card sx={{ mb: 4, borderRadius: '16px', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Welcome, {userData?.name || "Patient"}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Your secure mental health records are stored on the blockchain
              </Typography>
              <Chip 
                label="Patient" 
                color="primary" 
                sx={{ mt: 1 }} 
                icon={<PersonIcon />}
              />
            </CardContent>
          </Card>

          {/* Dashboard Content */}
          <Grid container spacing={4}>
            {/* Medical Records Section */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <MedicalInformationIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    My Medical Records
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : dataError ? (
                  <Alert severity="error" sx={{ mb: 2 }}>{dataError}</Alert>
                ) : patientRecords.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No medical records found
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Your therapist will create records during consultations
                    </Typography>
                  </Box>
                ) : (
                  <List>
                    {patientRecords.map((record, index) => (
                      <React.Fragment key={record.recordId}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText 
                            primary={record.diagnosis} 
                            secondary={`Date: ${new Date(Number(record.timestamp) * 1000).toLocaleDateString()}`}
                          />
                          <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => {
                              // View record details
                              alert(`Prescription: ${record.prescription}\nNotes: ${record.notes}`);
                            }}
                          >
                            View
                          </Button>
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
            
            {/* Appointments Section */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EventIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    My Appointments
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : appointments.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                      No upcoming appointments
                    </Typography>
                    <Button 
                      variant="contained" 
                      color="primary"
                      onClick={() => navigate('/schedule-appointment')}
                    >
                      Schedule Appointment
                    </Button>
                  </Box>
                ) : (
                  <List>
                    {appointments.map((appointment, index) => (
                      <React.Fragment key={appointment.appointmentId}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText
                            primary={`Appointment with ${appointment.therapist.substring(0, 8)}...`}
                            secondary={`${new Date(Number(appointment.timestamp) * 1000).toLocaleString()} - ${appointment.status}`}
                          />
                          <Box>
                            <Button 
                              variant="outlined" 
                              color="secondary" 
                              size="small"
                              sx={{ mr: 1 }}
                              disabled={appointment.status !== 'Scheduled'}
                              onClick={() => {
                                if (contract && account) {
                                  contract.methods.cancelAppointment(appointment.appointmentId)
                                    .send({ from: account })
                                    .then(() => {
                                      window.location.reload();
                                    })
                                    .catch((err: any) => {
                                      console.error("Error cancelling appointment:", err);
                                      alert("Failed to cancel appointment");
                                    });
                                }
                              }}
                            >
                              Cancel
                            </Button>
                          </Box>
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
            
            {/* Authorized Therapists Section */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, borderRadius: '12px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PeopleIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Authorized Therapists
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                <Box sx={{ mb: 2 }}>
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => {
                      const address = prompt("Enter therapist wallet address to authorize:");
                      if (address) {
                        authorizeTherapist(address);
                      }
                    }}
                  >
                    Authorize New Therapist
                  </Button>
                </Box>
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : therapists.length === 0 ? (
                  <Typography variant="body1" color="text.secondary">
                    No therapists authorized yet
                  </Typography>
                ) : (
                  <List>
                    {therapists.map((therapist, index) => (
                      <React.Fragment key={therapist.address}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText
                            primary={therapist.name}
                            secondary={
                              <>
                                <Typography component="span" variant="body2">
                                  Specialization: {therapist.specialization}
                                </Typography>
                                <br />
                                <Typography component="span" variant="body2">
                                  Address: {`${therapist.address.substring(0, 8)}...${therapist.address.substring(36)}`}
                                </Typography>
                              </>
                            }
                          />
                          <Button 
                            variant="outlined" 
                            color="error" 
                            size="small"
                            onClick={() => {
                              // Handle revoke access - Not implemented in contract
                              alert("Revoke access functionality would be implemented here");
                            }}
                          >
                            Revoke Access
                          </Button>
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

export default PatientDashboard;