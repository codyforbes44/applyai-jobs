-- Create function to get secure interview statistics
CREATE OR REPLACE FUNCTION get_secure_interview_statistics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_sessions', COUNT(*),
    'active_sessions', COUNT(*) FILTER (WHERE status = 'in_progress'),
    'completed_sessions', COUNT(*) FILTER (WHERE status = 'completed'),
    'expired_sessions', COUNT(*) FILTER (WHERE status = 'expired'),
    'pending_mfa', COUNT(*) FILTER (WHERE status = 'pending_mfa'),
    'mfa_verified', COUNT(*) FILTER (WHERE mfa_verified = true),
    'identity_verified', COUNT(*) FILTER (WHERE identity_verified = true),
    'avg_duration_seconds', AVG(interview_duration_seconds) FILTER (WHERE interview_duration_seconds IS NOT NULL),
    'success_rate', 
      CASE 
        WHEN COUNT(*) > 0 THEN 
          ROUND((COUNT(*) FILTER (WHERE status = 'completed')::numeric / COUNT(*)::numeric) * 100, 2)
        ELSE 0 
      END,
    'failed_mfa', COUNT(*) FILTER (WHERE status = 'expired' AND mfa_verified = false),
    'last_24h_sessions', COUNT(*) FILTER (WHERE created_at > now() - interval '24 hours')
  ) INTO result
  FROM secure_interview_sessions;
  
  RETURN result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_secure_interview_statistics() TO authenticated;