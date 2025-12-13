import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify service role authentication - only authorized cron jobs can call this
    const authHeader = req.headers.get('authorization');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    if (!authHeader || !authHeader.includes(serviceRoleKey)) {
      console.warn('Unauthorized cleanup attempt blocked');
      return new Response(
        JSON.stringify({ error: 'Unauthorized. Service role key required.' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      serviceRoleKey
    );

    console.log('Starting authorized cleanup of stale data...');

    // 1. Delete anonymous applications older than 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    
    const { data: anonymousApps, error: appsError } = await supabase
      .from('applications')
      .delete()
      .eq('is_anonymous', true)
      .lt('created_at', sevenDaysAgo)
      .select();

    if (appsError) {
      console.error('Error cleaning anonymous applications:', appsError);
    } else {
      console.log(`Cleaned up ${anonymousApps?.length || 0} anonymous applications`);
    }

    // 2. Delete expired secure interview sessions older than 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    
    const { data: expiredSessions, error: sessionsError } = await supabase
      .from('secure_interview_sessions')
      .delete()
      .eq('status', 'expired')
      .lt('created_at', thirtyDaysAgo)
      .select();

    if (sessionsError) {
      console.error('Error cleaning expired sessions:', sessionsError);
    } else {
      console.log(`Cleaned up ${expiredSessions?.length || 0} expired interview sessions`);
    }

    // 3. Delete old MFA verification records (verified or expired > 24 hours)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    const { data: oldMFA, error: mfaError } = await supabase
      .from('application_mfa_verifications')
      .delete()
      .or(`verified_at.lt.${twentyFourHoursAgo},expires_at.lt.${twentyFourHoursAgo}`)
      .select();

    if (mfaError) {
      console.error('Error cleaning old MFA records:', mfaError);
    } else {
      console.log(`Cleaned up ${oldMFA?.length || 0} old MFA verification records`);
    }

    // 4. Clean up old anonymous user profiles (no activity for 30 days)
    const { data: oldProfiles, error: profilesError } = await supabase
      .from('anonymous_users')
      .delete()
      .lt('last_activity', thirtyDaysAgo)
      .select();

    if (profilesError) {
      console.error('Error cleaning anonymous profiles:', profilesError);
    } else {
      console.log(`Cleaned up ${oldProfiles?.length || 0} old anonymous user profiles`);
    }

    const summary = {
      success: true,
      timestamp: new Date().toISOString(),
      deleted: {
        anonymous_applications: anonymousApps?.length || 0,
        expired_sessions: expiredSessions?.length || 0,
        old_mfa_records: oldMFA?.length || 0,
        anonymous_profiles: oldProfiles?.length || 0,
      },
      total_deleted: 
        (anonymousApps?.length || 0) + 
        (expiredSessions?.length || 0) + 
        (oldMFA?.length || 0) + 
        (oldProfiles?.length || 0),
    };

    console.log('Cleanup complete:', summary);

    return new Response(
      JSON.stringify(summary),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );

  } catch (error) {
    console.error('Unexpected error during cleanup:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        timestamp: new Date().toISOString(),
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});
