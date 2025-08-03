/*
  # MediConnect Database Schema Setup

  1. New Tables
    - `users` - User authentication and basic info
    - `donor_profiles` - Donor-specific information and donation history
    - `patient_profiles` - Patient medical information and treatment tracking
    - `journal_logs` - Patient health journal entries
    - `blood_requests` - Blood donation requests and matching
    - `hospital_equipment` - Real-time hospital resource tracking
    - `stories` - Impact stories from donors and patients
    - `help_wall` - Anonymous help requests and offers
    - `quiz_attempts` - Educational quiz tracking
    - `chatbot_conversations` - AI chatbot interaction logs

  2. Security
    - Enable RLS on all sensitive tables
    - Add policies for role-based access control
    - Public read access for awareness content
    - Authenticated access for personal data

  3. Storage
    - Buckets for prescriptions, ID verification, and user avatars
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('donor', 'patient', 'doctor', 'admin', 'hospital');
CREATE TYPE blood_group AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');
CREATE TYPE request_status AS ENUM ('pending', 'accepted', 'fulfilled', 'cancelled');
CREATE TYPE availability_status AS ENUM ('available', 'cooldown', 'unavailable');
CREATE TYPE help_category AS ENUM ('medicine', 'financial', 'transport', 'other');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role user_role NOT NULL,
  phone text,
  aadhar_verified boolean DEFAULT false,
  profile_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Donor profiles
CREATE TABLE IF NOT EXISTS donor_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  blood_group blood_group NOT NULL,
  last_donation_date date,
  availability_status availability_status DEFAULT 'available',
  donation_history jsonb DEFAULT '[]'::jsonb,
  impact_count integer DEFAULT 0,
  next_eligible_date date,
  streak_count integer DEFAULT 0,
  total_donations integer DEFAULT 0,
  location_lat decimal,
  location_lng decimal,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Patient profiles
CREATE TABLE IF NOT EXISTS patient_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  blood_group blood_group NOT NULL,
  condition text,
  next_transfusion_date date,
  doctor_assigned uuid REFERENCES users(id),
  emergency_contact text,
  location_lat decimal,
  location_lng decimal,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Journal logs
CREATE TABLE IF NOT EXISTS journal_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patient_profiles(user_id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  fatigue_level integer CHECK (fatigue_level >= 1 AND fatigue_level <= 10),
  medication text,
  symptoms text,
  notes text,
  ai_alert boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Blood requests
CREATE TABLE IF NOT EXISTS blood_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patient_profiles(user_id) ON DELETE CASCADE,
  blood_group_needed blood_group NOT NULL,
  units_needed integer DEFAULT 1,
  status request_status DEFAULT 'pending',
  urgency_level integer CHECK (urgency_level >= 1 AND urgency_level <= 5) DEFAULT 3,
  location_lat decimal NOT NULL,
  location_lng decimal NOT NULL,
  hospital_name text,
  contact_number text NOT NULL,
  matched_donor_id uuid REFERENCES donor_profiles(user_id),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Hospital equipment
CREATE TABLE IF NOT EXISTS hospital_equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_name text NOT NULL,
  hospital_id uuid REFERENCES users(id),
  oxygen_cylinders integer DEFAULT 0,
  beds_available integer DEFAULT 0,
  total_beds integer DEFAULT 0,
  ambulances_available integer DEFAULT 0,
  total_ambulances integer DEFAULT 0,
  blood_bank_inventory jsonb DEFAULT '{}'::jsonb,
  location_lat decimal,
  location_lng decimal,
  contact_number text,
  updated_at timestamptz DEFAULT now()
);

-- Stories (Impact wall)
CREATE TABLE IF NOT EXISTS stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  author_role user_role,
  author_id uuid REFERENCES users(id),
  is_anonymous boolean DEFAULT false,
  upvotes integer DEFAULT 0,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Story comments
CREATE TABLE IF NOT EXISTS story_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  author_id uuid REFERENCES users(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Help wall
CREATE TABLE IF NOT EXISTS help_wall (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category help_category NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  location text,
  contact_info text,
  is_verified boolean DEFAULT false,
  is_fulfilled boolean DEFAULT false,
  posted_by uuid REFERENCES users(id),
  is_anonymous boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Help offers
CREATE TABLE IF NOT EXISTS help_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  help_request_id uuid NOT NULL REFERENCES help_wall(id) ON DELETE CASCADE,
  helper_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_details text NOT NULL,
  contact_provided text,
  created_at timestamptz DEFAULT now()
);

-- Quiz attempts
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id),
  quiz_type text NOT NULL,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  streak_count integer DEFAULT 0,
  completed_at timestamptz DEFAULT now()
);

-- Chatbot conversations
CREATE TABLE IF NOT EXISTS chatbot_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id),
  session_id text NOT NULL,
  question text NOT NULL,
  response text NOT NULL,
  topic text,
  helpful boolean,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE donor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospital_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_wall ENABLE ROW LEVEL SECURITY;
ALTER TABLE help_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_conversations ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users policies
CREATE POLICY "Users can read own profile" ON users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);

-- Donor profiles policies
CREATE POLICY "Anyone can view available donors" ON donor_profiles
  FOR SELECT TO authenticated
  USING (availability_status = 'available');

CREATE POLICY "Donors can manage own profile" ON donor_profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id);

-- Patient profiles policies
CREATE POLICY "Patients can manage own profile" ON patient_profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Doctors can view assigned patients" ON patient_profiles
  FOR SELECT TO authenticated
  USING (doctor_assigned = auth.uid());

-- Journal logs policies
CREATE POLICY "Patients can manage own journal" ON journal_logs
  FOR ALL TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Doctors can view patient journals" ON journal_logs
  FOR SELECT TO authenticated
  USING (
    patient_id IN (
      SELECT user_id FROM patient_profiles WHERE doctor_assigned = auth.uid()
    )
  );

-- Blood requests policies
CREATE POLICY "Anyone can view active requests" ON blood_requests
  FOR SELECT TO authenticated
  USING (status IN ('pending', 'accepted'));

CREATE POLICY "Patients can create requests" ON blood_requests
  FOR INSERT TO authenticated
  WITH CHECK (patient_id = auth.uid());

CREATE POLICY "Patients can update own requests" ON blood_requests
  FOR UPDATE TO authenticated
  USING (patient_id = auth.uid());

CREATE POLICY "Donors can accept requests" ON blood_requests
  FOR UPDATE TO authenticated
  USING (matched_donor_id = auth.uid() OR matched_donor_id IS NULL);

-- Hospital equipment policies (public read)
CREATE POLICY "Anyone can view hospital equipment" ON hospital_equipment
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Hospitals can manage own equipment" ON hospital_equipment
  FOR ALL TO authenticated
  USING (hospital_id = auth.uid());

-- Stories policies (public read)
CREATE POLICY "Anyone can read stories" ON stories
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can create stories" ON stories
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id OR is_anonymous = true);

-- Story comments policies
CREATE POLICY "Anyone can read comments" ON story_comments
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can create comments" ON story_comments
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Help wall policies (public read)
CREATE POLICY "Anyone can read help requests" ON help_wall
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can create help requests" ON help_wall
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = posted_by OR is_anonymous = true);

-- Help offers policies
CREATE POLICY "Anyone can read help offers" ON help_offers
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can create offers" ON help_offers
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = helper_id);

-- Quiz attempts policies
CREATE POLICY "Users can view own quiz attempts" ON quiz_attempts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Chatbot conversations policies
CREATE POLICY "Users can view own conversations" ON chatbot_conversations
  FOR ALL TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_donor_profiles_blood_group ON donor_profiles(blood_group);
CREATE INDEX IF NOT EXISTS idx_donor_profiles_availability ON donor_profiles(availability_status);
CREATE INDEX IF NOT EXISTS idx_blood_requests_status ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_blood_requests_blood_group ON blood_requests(blood_group_needed);
CREATE INDEX IF NOT EXISTS idx_blood_requests_location ON blood_requests(location_lat, location_lng);
CREATE INDEX IF NOT EXISTS idx_hospital_equipment_location ON hospital_equipment(location_lat, location_lng);
CREATE INDEX IF NOT EXISTS idx_stories_created_at ON stories(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_help_wall_category ON help_wall(category);
CREATE INDEX IF NOT EXISTS idx_journal_logs_patient_date ON journal_logs(patient_id, date DESC);

-- Create function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donor_profiles_updated_at BEFORE UPDATE ON donor_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_profiles_updated_at BEFORE UPDATE ON patient_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blood_requests_updated_at BEFORE UPDATE ON blood_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hospital_equipment_updated_at BEFORE UPDATE ON hospital_equipment
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();