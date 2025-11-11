import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createSupabaseClient();
    const { sessionId, sessionToken, conversationId } = await req.json();

    // Validate input
    if (!sessionId || !sessionToken) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: sessionId, sessionToken' }),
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

    // Calculate interview duration
    const startedAt = session.interview_started_at ? new Date(session.interview_started_at) : null;
    const completedAt = new Date();
    const durationSeconds = startedAt 
      ? Math.floor((completedAt.getTime() - startedAt.getTime()) / 1000)
      : null;

    // Update session as completed
    const { error: updateError } = await supabase
      .from('secure_interview_sessions')
      .update({
        status: 'completed',
        interview_completed_at: completedAt.toISOString(),
        interview_duration_seconds: durationSeconds,
        conversation_id: conversationId,
      })
      .eq('id', sessionId);

    if (updateError) {
      console.error('Error completing session:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to complete session' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log audit event
    await supabase.from('secure_interview_audit_log').insert({
      session_id: sessionId,
      event_type: 'interview_completed',
      event_details: {
        duration_seconds: durationSeconds,
        conversation_id: conversationId,
      },
    });

    // If there's an application_id, update the application status
    if (session.application_id) {
      await supabase
        .from('applications')
        .update({
          status: 'interview_completed',
          interview_date: completedAt.toISOString(),
        })
        .eq('id', session.application_id);
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        durationSeconds,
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
