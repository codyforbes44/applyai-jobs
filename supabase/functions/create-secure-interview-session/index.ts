import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createSupabaseClient();
    const { jobId, email, name, phone, ipAddress, userAgent } = await req.json();

    // Validate input
    if (!jobId || !email || !name) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: jobId, email, name' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify job exists and is active
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('id, title, company')
      .eq('id', jobId)
      .eq('status', 'active')
      .single();

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: 'Job not found or inactive' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate secure session token
    const sessionToken = crypto.randomUUID();

    // Create secure interview session
    const { data: session, error: sessionError } = await supabase
      .from('secure_interview_sessions')
      .insert({
        job_id: jobId,
        candidate_email: email,
        candidate_name: name,
        candidate_phone: phone,
        session_token: sessionToken,
        status: 'pending_mfa',
        ip_address: ipAddress,
        user_agent: userAgent,
      })
      .select()
      .single();

    if (sessionError) {
      console.error('Error creating session:', sessionError);
      return new Response(
        JSON.stringify({ error: 'Failed to create interview session' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log audit event
    await supabase.from('secure_interview_audit_log').insert({
      session_id: session.id,
      event_type: 'session_created',
      event_details: {
        job_id: jobId,
        candidate_email: email,
      },
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    return new Response(
      JSON.stringify({
        sessionId: session.id,
        sessionToken: session.session_token,
        expiresAt: session.expires_at,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
