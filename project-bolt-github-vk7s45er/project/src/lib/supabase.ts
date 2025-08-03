import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export type UserRole = 'donor' | 'patient' | 'doctor' | 'admin' | 'hospital';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type RequestStatus = 'pending' | 'accepted' | 'fulfilled' | 'cancelled';
export type AvailabilityStatus = 'available' | 'cooldown' | 'unavailable';
export type HelpCategory = 'medicine' | 'financial' | 'transport' | 'other';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  aadhar_verified: boolean;
  profile_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DonorProfile {
  user_id: string;
  blood_group: BloodGroup;
  last_donation_date?: string;
  availability_status: AvailabilityStatus;
  donation_history: any[];
  impact_count: number;
  next_eligible_date?: string;
  streak_count: number;
  total_donations: number;
  location_lat?: number;
  location_lng?: number;
}

export interface PatientProfile {
  user_id: string;
  blood_group: BloodGroup;
  condition?: string;
  next_transfusion_date?: string;
  doctor_assigned?: string;
  emergency_contact?: string;
  location_lat?: number;
  location_lng?: number;
}

export interface BloodRequest {
  id: string;
  patient_id: string;
  blood_group_needed: BloodGroup;
  units_needed: number;
  status: RequestStatus;
  urgency_level: number;
  location_lat: number;
  location_lng: number;
  hospital_name?: string;
  contact_number: string;
  matched_donor_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}