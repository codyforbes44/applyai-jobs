import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createSupabaseClient();
    const { sessionId, sessionToken, step, ...updateData } = await req.json();

    // Validate input
    if (!sessionId || !sessionToken || !step) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: sessionId, sessionToken, step' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify session exists and token matches
    const { data: session, error: sessionError } = await supabase
      .from('secure_interview_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('session_token', sessionToken)
      .single();

    if (sessionError || !session) {
      return new Response(
        JSON.stringify({ error: 'Invalid session or token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if session is expired
    const expiresAt = new Date(session.expires_at);
    if (expiresAt < new Date()) {
      await supabase
        .from('secure_interview_sessions')
        .update({ status: 'expired' })
        .eq('id', sessionId);

      return new Response(
        JSON.stringify({ error: 'Session has expired' }),
        { status: 410, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Map step to status
    const statusMap: Record<string, string> = {
      mfa: 'mfa_verified',
      identity: 'identity_verified',
      interview: 'in_progress',
      complete: 'completed',
    };

    const newStatus = statusMap[step] || session.status;

    // Update session
    const { error: updateError } = await supabase
      .from('secure_interview_sessions')
      .update({
        status: newStatus,
        ...updateData,
      })
      .eq('id', sessionId);

    if (updateError) {
      console.error('Error updating session:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update session' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log audit event
    await supabase.from('secure_interview_audit_log').insert({
      session_id: sessionId,
      event_type: `step_${step}_completed`,
      event_details: {
        previous_status: session.status,
        new_status: newStatus,
        update_data: updateData,
      },
    });

    return new Response(
      JSON.stringify({ success: true, status: newStatus }),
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
