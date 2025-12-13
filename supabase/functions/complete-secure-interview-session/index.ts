import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createSupabaseClient();
    const { 
      sessionId, 
      sessionToken, 
      conversationId, 
      triggerATSHandoff,
      handoffData 
    } = await req.json();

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

      // Create interview_sessions record for tracking
      const { data: interviewSession, error: interviewError } = await supabase
        .from('interview_sessions')
        .insert({
          application_id: session.application_id,
          job_id: session.job_id || handoffData?.job_id,
          status: 'completed',
          completed_at: completedAt.toISOString(),
          started_at: startedAt?.toISOString() || completedAt.toISOString(),
          duration_minutes: durationSeconds ? Math.ceil(durationSeconds / 60) : null,
        })
        .select('id')
        .single();

      if (interviewError) {
        console.error('Failed to create interview session record:', interviewError);
      }

      // Trigger ATS partner handoff if requested
      if (triggerATSHandoff && handoffData) {
        try {
          const candidateData = handoffData.candidate_data || {
            name: session.candidate_name,
            email: session.candidate_email,
            phone: session.candidate_phone,
          };

          const jobId = handoffData.job_id || session.job_id;

          if (jobId && candidateData.email) {
            // Get job data for handoff
            const { data: jobData } = await supabase
              .from('jobs')
              .select('id, title, company')
              .eq('id', jobId)
              .single();

            // Create ATS handoff record
            const { data: handoff, error: handoffError } = await supabase
              .from('ats_partner_handoffs')
              .insert({
                interview_id: interviewSession?.id || sessionId,
                application_id: session.application_id,
                job_id: jobId,
                candidate_data: candidateData,
                interview_data: {
                  conversation_id: conversationId,
                  duration_seconds: durationSeconds,
                  completed_at: completedAt.toISOString(),
                  secure_session_id: sessionId,
                },
                job_data: jobData || { id: jobId },
                handoff_status: 'pending',
                redirect_url: `/interview/handoff/${session.application_id}`,
              })
              .select('id, redirect_url')
              .single();

            if (handoffError) {
              console.error('Failed to create ATS handoff record:', handoffError);
            } else {
              console.log('ATS handoff record created:', handoff?.id);
              
              // Update handoff status to sent
              await supabase
                .from('ats_partner_handoffs')
                .update({
                  handoff_status: 'sent',
                  sent_at: new Date().toISOString(),
                })
                .eq('id', handoff.id);
            }
          }
        } catch (handoffError) {
          console.error('ATS handoff error (non-blocking):', handoffError);
          // Don't fail the completion on handoff error
        }
      }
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
