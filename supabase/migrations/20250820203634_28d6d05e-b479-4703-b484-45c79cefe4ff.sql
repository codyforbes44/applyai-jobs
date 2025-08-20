-- Final cleanup: Convert any remaining 'candidate' roles to 'jobseeker' in the database
-- This ensures full consistency between database and application layer

-- Update any remaining 'candidate' values to 'jobseeker' in user_roles table
UPDATE public.user_roles 
SET role = 'jobseeker'::app_role 
WHERE role::text = 'candidate';

-- Ensure the enum is properly defined with jobseeker instead of candidate
-- Note: This will only work if there are no active references to 'candidate'
DO $$
BEGIN
  -- Drop and recreate the enum to clean up old values
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role' AND typcategory = 'E') THEN
    -- Create a temporary enum
    CREATE TYPE app_role_new AS ENUM ('admin', 'hr', 'employer', 'jobseeker', 'unauthorized');
    
    -- Convert existing columns to use the new enum
    ALTER TABLE user_roles ALTER COLUMN role TYPE app_role_new USING role::text::app_role_new;
    
    -- Drop the old enum and rename the new one
    DROP TYPE app_role CASCADE;
    ALTER TYPE app_role_new RENAME TO app_role;
  ELSE
    -- If enum doesn't exist, create it fresh
    CREATE TYPE app_role AS ENUM ('admin', 'hr', 'employer', 'jobseeker', 'unauthorized');
  END IF;
END $$;

-- Ensure any security events are logged properly
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'role_migration_cleanup',
  jsonb_build_object(
    'migration', 'candidate_to_jobseeker_cleanup',
    'timestamp', now(),
    'description', 'Cleaned up candidate role references to jobseeker'
  )
);