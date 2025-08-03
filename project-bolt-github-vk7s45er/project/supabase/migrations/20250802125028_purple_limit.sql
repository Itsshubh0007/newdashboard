/*
  # Create Storage Buckets

  1. Storage Buckets
    - `prescriptions` - Patient prescription documents
    - `id-verification` - Aadhar/ID verification documents
    - `avatars` - User profile pictures
    - `medical-reports` - Medical reports and test results

  2. Storage Policies
    - Users can upload their own files
    - Authenticated access for viewing sensitive documents
    - Public access for avatars
*/

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('prescriptions', 'prescriptions', false),
  ('id-verification', 'id-verification', false),
  ('avatars', 'avatars', true),
  ('medical-reports', 'medical-reports', false)
ON CONFLICT (id) DO NOTHING;

-- Prescriptions bucket policies
CREATE POLICY "Users can upload own prescriptions" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'prescriptions' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own prescriptions" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'prescriptions' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ID verification bucket policies
CREATE POLICY "Users can upload own ID documents" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'id-verification' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view ID documents" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'id-verification' AND 
    (auth.uid()::text = (storage.foldername(name))[1] OR 
     EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
  );

-- Avatars bucket policies (public)
CREATE POLICY "Anyone can view avatars" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own avatar" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Medical reports bucket policies
CREATE POLICY "Users can upload own medical reports" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'medical-reports' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users and assigned doctors can view medical reports" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'medical-reports' AND 
    (auth.uid()::text = (storage.foldername(name))[1] OR 
     EXISTS (
       SELECT 1 FROM patient_profiles 
       WHERE user_id::text = (storage.foldername(name))[1] 
       AND doctor_assigned = auth.uid()
     ))
  );