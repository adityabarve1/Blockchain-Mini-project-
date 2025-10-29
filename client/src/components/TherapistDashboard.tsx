import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, Typography, Box, Paper, Grid as MuiGrid, Button, 
  List, ListItem, ListItemText, TextField, Avatar, Chip, Divider,
  Card, CardContent, CircularProgress, Alert, FormControlLabel,
  Checkbox
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonIcon from '@mui/icons-material/Person';
import EventIcon from '@mui/icons-material/Event';
import NoteAddIcon from '@mui/icons-material/NoteAdd';

const Grid = MuiGrid as any; // Type assertion to fix the TypeScript error

const TherapistDashboard = () => {
  const navigate = useNavigate();
  const { contract, account, loading, error, userRole, userData } = useWeb3();
  
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [fetchingData, setFetchingData] = useState(false);
  const [dataError, setDataError] = useState('');
  
  // New record form state
  const [newRecord, setNewRecord] = useState({
    patientAddress: '',
    diagnosis: '',
    prescription: '',
    notes: '',
    isConfidential: false
  });

  // Handle form input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewRecord({
      ...newRecord,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  // Create new health record
  const createHealthRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contract || !account) return;
    
    try {
      await contract.methods.createHealthRecord(
        newRecord.patientAddress,
        newRecord.diagnosis,
        newRecord.prescription,
        newRecord.notes,
        newRecord.isConfidential
      ).send({ from: account });
      
      // Reset form after successful submission
      setNewRecord({
        patientAddress: '',
        diagnosis: '',
        prescription: '',
        notes: '',
        isConfidential: false
      });
      
      alert("Medical record created successfully!");
    } catch (err: any) {
      console.error("Error creating health record:", err);
      setDataError(err.message);
    }
  };
  
  // Confirm appointment
  const confirmAppointment = async (appointmentId: string) => {
    if (!contract || !account) return;
    
    try {
      await contract.methods.confirmAppointment(appointmentId).send({ from: account });
      
      // Refresh appointments after confirmation
      fetchTherapistData();
    } catch (err: any) {
      console.error("Error confirming appointment:", err);
      setDataError(err.message);
    }
  };
  
  // Complete appointment
  const completeAppointment = async (appointmentId: string) => {
    if (!contract || !account) return;
    
    try {
      await contract.methods.completeAppointment(appointmentId).send({ from: account });
      
      // Refresh appointments after completion
      fetchTherapistData();
    } catch (err: any) {
      console.error("Error completing appointment:", err);
      setDataError(err.message);
    }
  };
  
  // Fetch therapist data
  const fetchTherapistData = useCallback(async () => {
    if (!contract || !account || userRole !== 'therapist') return;
    
    setFetchingData(true);
    setDataError('');
    
    try {
      // Use the getTherapistAppointments function from contract
      const appointmentIds: any = await contract.methods.getTherapistAppointments(account).call({ from: account });
      let therapistAppointments: any[] = [];
      let patientAddresses = new Set<string>();
      
      console.log('Therapist appointment IDs:', appointmentIds);
      
      // Get details for each appointment
      if (Array.isArray(appointmentIds) && appointmentIds.length > 0) {
        for (const id of appointmentIds) {
          if (id && id !== '0') {
            const appointment: any = await contract.methods.appointments(id).call();
            if (appointment && appointment.patient) {
              therapistAppointments.push(appointment);
              patientAddresses.add(appointment.patient);
            }
          }
        }
      }
      
      setAppointments(therapistAppointments);
      
      // Get patient details for each unique patient address
      const patientPromises = Array.from(patientAddresses).map(async (address: any) => {
        const patient: any = await contract.methods.patients(address).call();
        const isAuthorized: any = await contract.methods.patientTherapistAuth(address, account).call();
        
        return {
          address,
          name: patient?.name || 'Unknown',
          age: patient?.age || 0,
          gender: patient?.gender || 'Unknown',
          isAuthorized: Boolean(isAuthorized)
        };
      });
      
      const patientData = await Promise.all(patientPromises);
      setPatients(patientData);
    } catch (err: any) {
      console.error("Error fetching therapist data:", err);
      setDataError(err.message);
    } finally {
      setFetchingData(false);
    }
  }, [contract, account, userRole]);
  
  // Fetch data on component mount
  useEffect(() => {
    if (contract && account && userRole === 'therapist') {
      fetchTherapistData();
    }
  }, [contract, account, userRole, fetchTherapistData]);
  
  // Redirect if not a therapist
  useEffect(() => {
    if (!loading && userRole !== 'therapist' && userRole !== 'none') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);
  
  // State for verification status
  const [isVerified, setIsVerified] = useState<boolean>(false);

  // Check verification status
  useEffect(() => {
    const checkVerificationStatus = async () => {
      if (!contract || !account) return;
      try {
        const therapist: any = await contract.methods.therapists(account).call();
        setIsVerified(Boolean(therapist?.isVerified));
      } catch (err) {
        console.error("Error checking verification status:", err);
      }
    };
    checkVerificationStatus();
  }, [contract, account]);

  // Only redirect if not a therapist at all (registered or not)
  useEffect(() => {
    if (!loading && userRole !== 'therapist' && userRole !== 'none') {
      navigate('/');
    }
  }, [userRole, loading, navigate]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
          <MedicalServicesIcon />
        </Avatar>
        <Typography variant="h4" component="h1">
          Therapist Dashboard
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
      ) : userRole !== 'therapist' ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" paragraph>
            This dashboard is for registered therapists only
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/register')}>
            Register as Therapist
          </Button>
        </Paper>
      ) : !isVerified ? (
        <Card sx={{ p: 3, textAlign: 'center', borderRadius: '16px', boxShadow: 3 }}>
          <CardContent>
            <MedicalServicesIcon color="secondary" sx={{ fontSize: 60, opacity: 0.7, mb: 2 }} />
            <Typography variant="h5" paragraph>
              Your account is pending verification by the administrator
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              You will be able to manage patients and appointments once your credentials are verified.
              This usually takes 24-48 hours.
            </Typography>
            <Chip 
              label="Pending Verification" 
              color="warning" 
              sx={{ mt: 1 }}
            />
            <Button 
              variant="outlined" 
              color="primary"
              sx={{ mt: 3 }}
              onClick={() => navigate('/')}
            >
              Return to Home
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box>
          {/* Welcome Card */}
          <Card sx={{ mb: 4, borderRadius: '16px', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Welcome, Dr. {userData?.name || "Therapist"}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Your patients' mental health records are securely stored on the blockchain
              </Typography>
              <Chip 
                label="Verified Therapist" 
                color="success" 
                sx={{ mt: 1 }} 
                icon={<MedicalServicesIcon />}
              />
            </CardContent>
          </Card>

          <Grid container spacing={4}>
            {/* My Patients Section */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: '12px', height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PersonIcon color="secondary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    My Patients
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : dataError ? (
                  <Alert severity="error" sx={{ mb: 2 }}>{dataError}</Alert>
                ) : patients.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      No patients have authorized you yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Patients need to authorize you to access their records
                    </Typography>
                  </Box>
                ) : (
                  <List>
                    {patients.map((patient, index) => (
                      <React.Fragment key={patient.address}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText 
                            primary={patient.name} 
                            secondary={
                              <>
                                <Typography component="span" variant="body2">
                                  Age: {patient.age} | Gender: {patient.gender}
                                </Typography>
                                <br />
                                <Typography component="span" variant="body2">
                                  Address: {`${patient.address.substring(0, 6)}...${patient.address.substring(38)}`}
                                </Typography>
                                <br />
                                {patient.isAuthorized ? (
                                  <Chip size="small" label="Authorized" color="success" sx={{ mt: 0.5 }} />
                                ) : (
                                  <Chip size="small" label="Not Authorized" color="error" sx={{ mt: 0.5 }} />
                                )}
                              </>
                            }
                          />
                          <Box>
                            <Button 
                              variant="outlined" 
                              size="small"
                              sx={{ mr: 1 }}
                              disabled={!patient.isAuthorized}
                              onClick={() => {
                                // View patient records would be implemented here
                                alert(`Viewing records for ${patient.name}`);
                              }}
                            >
                              View Records
                            </Button>
                            <Button 
                              variant="contained" 
                              size="small"
                              disabled={!patient.isAuthorized}
                              onClick={() => {
                                setNewRecord({
                                  ...newRecord,
                                  patientAddress: patient.address
                                });
                                // Scroll to the create record form
                                document.getElementById('create-record')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                            >
                              Add Record
                            </Button>
                          </Box>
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
                  <EventIcon color="secondary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Upcoming Appointments
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />
                
                {fetchingData ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : appointments.length === 0 ? (
                  <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                    No upcoming appointments
                  </Typography>
                ) : (
                  <List>
                    {appointments
                      .filter(app => !app.isCompleted)
                      .map((appointment, index) => (
                      <React.Fragment key={appointment.appointmentId}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemText
                            primary={`Patient: ${appointment.patient.substring(0, 6)}...${appointment.patient.substring(38)}`}
                            secondary={`${new Date(Number(appointment.timestamp) * 1000).toLocaleString()} - ${appointment.status}`}
                          />
                          <Box>
                            {!appointment.isConfirmed ? (
                              <Button 
                                variant="contained" 
                                color="primary"
                                size="small"
                                onClick={() => confirmAppointment(appointment.appointmentId)}
                              >
                                Confirm
                              </Button>
                            ) : !appointment.isCompleted ? (
                              <Button 
                                variant="contained" 
                                color="secondary"
                                size="small"
                                onClick={() => completeAppointment(appointment.appointmentId)}
                              >
                                Complete
                              </Button>
                            ) : (
                              <Chip label="Completed" color="success" size="small" />
                            )}
                          </Box>
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
            
            {/* Create Record Section */}
            <Grid item xs={12} id="create-record">
              <Paper sx={{ p: 3, borderRadius: '12px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <NoteAddIcon color="secondary" sx={{ mr: 1 }} />
                  <Typography variant="h6">
                    Create New Health Record
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />
                
                <Box component="form" onSubmit={createHealthRecord}>
                  <TextField
                    fullWidth
                    label="Patient Address"
                    name="patientAddress"
                    value={newRecord.patientAddress}
                    onChange={handleInputChange}
                    margin="normal"
                    required
                    helperText="Ethereum address of the patient (must have authorized you)"
                  />
                  <TextField
                    fullWidth
                    label="Diagnosis"
                    name="diagnosis"
                    value={newRecord.diagnosis}
                    onChange={handleInputChange}
                    margin="normal"
                    required
                    multiline
                    rows={2}
                  />
                  <TextField
                    fullWidth
                    label="Prescription"
                    name="prescription"
                    value={newRecord.prescription}
                    onChange={handleInputChange}
                    margin="normal"
                    required
                    multiline
                    rows={2}
                  />
                  <TextField
                    fullWidth
                    label="Notes"
                    name="notes"
                    value={newRecord.notes}
                    onChange={handleInputChange}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox 
                        checked={newRecord.isConfidential}
                        onChange={handleInputChange}
                        name="isConfidential"
                        color="primary"
                      />
                    }
                    label="Mark as Confidential"
                  />
                  <Button 
                    type="submit"
                    variant="contained" 
                    color="primary"
                    sx={{ mt: 2 }}
                    fullWidth
                    disabled={!newRecord.patientAddress || !newRecord.diagnosis || !newRecord.prescription}
                  >
                    Create Record
                  </Button>
                </Box>
                
                {dataError && (
                  <Alert severity="error" sx={{ mt: 2 }}>{dataError}</Alert>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default TherapistDashboard;