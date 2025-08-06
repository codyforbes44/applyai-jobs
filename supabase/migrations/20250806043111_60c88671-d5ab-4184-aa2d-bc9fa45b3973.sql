-- Insert admin profile for c@3bi.io
INSERT INTO public.profiles (user_id, role, full_name, email)
VALUES ('f7312dcc-6429-4bec-bb17-6f6b1852c8b9', 'admin', 'Administrator', 'c@3bi.io')
ON CONFLICT (user_id) DO UPDATE SET 
  role = 'admin',
  full_name = 'Administrator',
  email = 'c@3bi.io',
  updated_at = now();