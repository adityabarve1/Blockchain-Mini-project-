import { createClient } from '@supabase/supabase-js'

if (!process.env.REACT_APP_SUPABASE_URL || !process.env.REACT_APP_SUPABASE_ANON_KEY) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.REACT_APP_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    global: {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    },
    realtime: {
      params: {
        eventsPerSecond: 2, // Reduce realtime event frequency
      },
    },
  }
)

// Types for our database tables
export interface UserProfile {
  id: string
  email: string
  role: 'patient' | 'therapist' | 'admin'
  ethereum_address: string
  created_at?: string
}

export interface Appointment {
  id: string
  patient_id: string
  therapist_id: string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  created_at?: string
}

// Database helper functions
export const getUserByEmail = async (email: string): Promise<UserProfile | null> => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (error) throw error
  return data
}

export const createUser = async (profile: Omit<UserProfile, 'id' | 'created_at'>): Promise<UserProfile> => {
  const { data, error } = await supabase
    .from('user_profiles')
    .insert([profile])
    .select()
    .single()

  if (error) throw error
  return data
}

export const getAppointments = async (userId: string, role: 'patient' | 'therapist'): Promise<Appointment[]> => {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq(role === 'patient' ? 'patient_id' : 'therapist_id', userId)
    .order('date', { ascending: true })

  if (error) throw error
  return data
}

export const createAppointment = async (appointment: Omit<Appointment, 'id' | 'created_at'>): Promise<Appointment> => {
  const { data, error } = await supabase
    .from('appointments')
    .insert([appointment])
    .select()
    .single()

  if (error) throw error
  return data
}