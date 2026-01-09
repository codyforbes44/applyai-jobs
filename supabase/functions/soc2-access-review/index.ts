import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify authentication
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify admin role
    const { data: roleData } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      throw new Error('Insufficient permissions');
    }

    const reviewPeriodStart = new Date();
    reviewPeriodStart.setMonth(reviewPeriodStart.getMonth() - 1);
    const reviewPeriodEnd = new Date();

    // Get all users with roles
    const { data: userRoles } = await supabaseClient
      .from('user_roles')
      .select('user_id, role, created_at');

    const usersReviewed = new Set(userRoles?.map(r => r.user_id)).size || 0;
    const rolesReviewed = userRoles?.length || 0;

    // Check for anomalies
    const anomalies: string[] = [];
    const anomaliesFound = 0;

    // 1. Check for users with multiple admin roles (should be rare)
    const rolesByUser: Record<string, string[]> = {};
    userRoles?.forEach(ur => {
      if (!rolesByUser[ur.user_id]) {
        rolesByUser[ur.user_id] = [];
      }
      rolesByUser[ur.user_id].push(ur.role);
    });

    Object.entries(rolesByUser).forEach(([userId, roles]) => {
      if (roles.filter(r => r === 'admin').length > 1) {
        anomalies.push(`User ${userId} has duplicate admin roles`);
      }
    });

    // 2. Check for recently created admin accounts
    const recentAdmins = userRoles?.filter(ur => 
      ur.role === 'admin' && 
      new Date(ur.created_at) > reviewPeriodStart
    ) || [];

    if (recentAdmins.length > 0) {
      anomalies.push(`${recentAdmins.length} admin accounts created in review period`);
    }

    // 3. Check for suspicious access patterns
    const { data: suspiciousAccess } = await supabaseClient
      .from('security_events')
      .select('*')
      .eq('event_type', 'suspicious_public_access')
      .gte('created_at', reviewPeriodStart.toISOString());

    if (suspiciousAccess && suspiciousAccess.length > 0) {
      anomalies.push(`${suspiciousAccess.length} suspicious access events detected`);
    }

    // 4. Check for failed authentication attempts
    const { data: failedAuth } = await supabaseClient
      .from('security_events')
      .select('*')
      .eq('event_type', 'failed_login')
      .gte('created_at', reviewPeriodStart.toISOString());

    if (failedAuth && failedAuth.length > 10) {
      anomalies.push(`High number of failed login attempts: ${failedAuth.length}`);
    }

    // Actions taken
    const actionsTaken: string[] = [
      'Reviewed all user roles and permissions',
      'Verified admin account creation dates',
      'Analyzed authentication failure patterns',
      'Checked for suspicious access patterns'
    ];

    if (anomalies.length > 0) {
      actionsTaken.push('Flagged anomalies for further investigation');
    }

    // Build review data
    const reviewData = {
      userRoles: userRoles?.length || 0,
      uniqueUsers: usersReviewed,
      roleDistribution: {
        admin: userRoles?.filter(r => r.role === 'admin').length || 0,
        hr: userRoles?.filter(r => r.role === 'hr').length || 0,
        employer: userRoles?.filter(r => r.role === 'employer').length || 0,
        jobseeker: userRoles?.filter(r => r.role === 'jobseeker').length || 0
      },
      recentChanges: {
        adminAccountsCreated: recentAdmins.length,
        suspiciousAccessEvents: suspiciousAccess?.length || 0,
        failedAuthAttempts: failedAuth?.length || 0
      },
      anomalies
    };

    // Store the access review
    const { data: review, error: reviewError } = await supabaseClient
      .from('soc2_access_reviews')
      .insert({
        review_period_start: reviewPeriodStart.toISOString(),
        review_period_end: reviewPeriodEnd.toISOString(),
        reviewed_by: user.id,
        users_reviewed: usersReviewed,
        roles_reviewed: rolesReviewed,
        anomalies_found: anomalies.length,
        actions_taken: actionsTaken,
        review_data: reviewData,
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (reviewError) {
      throw reviewError;
    }

    // Log the audit event
    await supabaseClient.rpc('log_soc2_audit_event', {
      p_event_type: 'access_review_completed',
      p_control_id: 'CC6.3',
      p_action: 'periodic_review',
      p_status: anomalies.length > 0 ? 'warning' : 'success',
      p_details: { 
        review_id: review.id,
        users_reviewed: usersReviewed,
        anomalies_found: anomalies.length
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
        reviewId: review.id,
        usersReviewed,
        rolesReviewed,
        anomaliesFound: anomalies.length,
        anomalies,
        actionsTaken,
        reviewData
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error running access review:', error);
    // Sanitize error message to prevent information disclosure
    const isAuthError = error.message === 'Unauthorized' || error.message === 'Insufficient permissions';
    return new Response(
      JSON.stringify({
        error: isAuthError ? error.message : 'An error occurred processing your request. Please try again.',
        code: isAuthError ? 'AUTH_ERROR' : 'INTERNAL_ERROR'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: isAuthError ? 403 : 500,
      }
    );
  }
});
