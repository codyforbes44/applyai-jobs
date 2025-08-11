-- Add administrator role to andrew.w.gadomski@gmail.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('265489b5-fce1-448f-a81e-3753c7e9272d', 'admin'::app_role)
ON CONFLICT (user_id, role) DO NOTHING;

-- Also update their profile to have the admin role for backward compatibility
INSERT INTO public.profiles (user_id, role)
VALUES ('265489b5-fce1-448f-a81e-3753c7e9272d', 'admin')
ON CONFLICT (user_id) 
DO UPDATE SET role = 'admin';