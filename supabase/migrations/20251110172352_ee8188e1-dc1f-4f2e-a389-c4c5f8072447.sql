-- Add support for anonymous interview applications
-- This allows public visitors to complete interviews without authentication

-- Add is_anonymous column to applications table
ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN DEFAULT FALSE;

-- Add index for efficient cleanup of anonymous records
CREATE INDEX IF NOT EXISTS idx_applications_anonymous_created 
ON applications(is_anonymous, created_at) 
WHERE is_anonymous = true;

-- Add comment explaining the purpose
COMMENT ON COLUMN applications.is_anonymous IS 
'Flag for temporary anonymous applications created by public interview access. Automatically cleaned up after 7 days.';

-- Update RLS policy to allow anonymous inserts (already handled by existing policies)