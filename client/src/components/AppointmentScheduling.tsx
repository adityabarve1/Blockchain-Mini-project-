import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  TextField,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';

import { useWeb3 } from '../context/Web3Context';
import { supabase } from '../utils/supabase';

interface Therapist {
  id: string;
  name: string;
  specialization: string;
  consultationFee: string;
  ethereum_address: string;
}

interface TimeSlot {
  time: Date;
  available: boolean;
}

const AppointmentScheduling = () => {
  const { contract, account } = useWeb3();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [selectedTherapist, setSelectedTherapist] = useState<string>('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');

  // Fetch available therapists
  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        setLoading(true);
        const { data: therapistsData, error: therapistsError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('role', 'therapist');

        if (therapistsError) throw therapistsError;
        setTherapists(therapistsData || []);
      } catch (err: any) {
        setError('Failed to fetch therapists');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTherapists();
  }, []);

  const generateTimeSlots = useCallback(async () => {
    try {
      setLoading(true);
      // Generate time slots from 9 AM to 5 PM
      const slots: TimeSlot[] = [];
      
      for (let hour = 9; hour < 17; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        
        // Check if slot is already booked
        const { data: existingAppointments } = await supabase
          .from('appointments')
          .select('*')
          .eq('therapist_id', selectedTherapist)
          .eq('date', selectedDate)
          .eq('time', time);

        slots.push({
          time: new Date(`${selectedDate}T${time}`),
          available: !existingAppointments?.length
        });
      }
      
      // Note: timeSlots state removed as it's not used in the component
    } catch (err) {
      console.error('Error generating time slots:', err);
      setError('Failed to generate time slots');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTherapist]);

  // Generate time slots for selected date
  useEffect(() => {
    if (selectedDate && selectedTherapist) {
      generateTimeSlots();
    }
  }, [selectedDate, selectedTherapist, generateTimeSlots]);

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTime || !selectedTherapist || !account || !contract) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(''); // Clear previous errors
      
      console.log('Booking appointment with:');
      console.log('- Patient address:', account);
      console.log('- Therapist address:', selectedTherapist);
      console.log('- Date:', selectedDate);
      console.log('- Time:', selectedTime);
      
      // Look up patient UUID from ethereum address
      const { data: patientProfile, error: patientError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('ethereum_address', account.toLowerCase())
        .single();

      if (patientError) {
        console.error('Patient lookup error:', patientError);
        throw new Error('Patient profile lookup failed: ' + patientError.message);
      }
      
      if (!patientProfile) {
        throw new Error('Patient profile not found. Please ensure you are registered.');
      }

      // Look up therapist UUID from ethereum address
      const { data: therapistProfile, error: therapistError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('ethereum_address', selectedTherapist.toLowerCase())
        .single();

      if (therapistError) {
        console.error('Therapist lookup error:', therapistError);
        throw new Error('Therapist profile lookup failed: ' + therapistError.message);
      }
      
      if (!therapistProfile) {
        throw new Error('Therapist profile not found.');
      }

      console.log('✓ Patient UUID:', patientProfile.id);
      console.log('✓ Therapist UUID:', therapistProfile.id);
      
      // Create appointment in Supabase with UUIDs
      const { error: appointmentError } = await supabase
        .from('appointments')
        .insert([{
          patient_id: patientProfile.id,
          therapist_id: therapistProfile.id,
          date: selectedDate,
          time: selectedTime,
          status: 'pending',
          notes: notes
        }])
        .select()
        .single();

      if (appointmentError) throw appointmentError;

      console.log('✓ Appointment created in Supabase');

      // Convert selected date and time to timestamp for smart contract
      const timestamp = new Date(`${selectedDate}T${selectedTime}`).getTime() / 1000;

      console.log('Creating blockchain appointment with timestamp:', Math.floor(timestamp));

      // Create appointment in smart contract
      await contract.methods
        .scheduleAppointment(
          selectedTherapist,
          Math.floor(timestamp)
        )
        .send({ from: account });

      console.log('✓ Appointment created on blockchain');

      setSuccess(true);
      setConfirmDialogOpen(false);
      
      // Reset form
      setSelectedDate('');
      setSelectedTime('');
      setSelectedTherapist('');
      setNotes('');
    } catch (err: any) {
      console.error('Error booking appointment:', err);
      setError('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Schedule an Appointment
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Appointment scheduled successfully!
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Select Therapist</InputLabel>
              <Select
                value={selectedTherapist}
                onChange={(e) => setSelectedTherapist(e.target.value)}
                label="Select Therapist"
              >
                {therapists.map((therapist) => (
                  <MenuItem key={therapist.id} value={therapist.ethereum_address}>
                    {therapist.name} - {therapist.specialization}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              type="date"
              label="Select Date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              type="time"
              label="Select Time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              inputProps={{ step: 3600 }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Notes (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => setConfirmDialogOpen(true)}
              disabled={!selectedDate || !selectedTime || !selectedTherapist || loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Schedule Appointment'}
            </Button>
          </Grid>
        </Grid>

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle>Confirm Appointment</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                Are you sure you want to schedule this appointment?
              </Typography>
              {selectedTherapist && selectedDate && selectedTime && (
                <>
                  <Typography variant="body2">
                    Therapist: {therapists.find(t => t.id === selectedTherapist)?.name}
                  </Typography>
                  <Typography variant="body2">
                    Date: {selectedDate}
                  </Typography>
                  <Typography variant="body2">
                    Time: {selectedTime}
                  </Typography>
                </>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleBookAppointment} variant="contained" color="primary">
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Container>
  );
};

export default AppointmentScheduling;