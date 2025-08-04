import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { jobId, name, email, phone, accommodationNeeded } = await req.json();

    if (!jobId || !name || !email) {
      throw new Error('Job ID, name, and email are required');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify job exists and is active
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('status', 'active')
      .single();

    if (jobError || !job) {
      throw new Error('Job not found or not active');
    }

    // Check for existing application
    const { data: existingApp, error: checkError } = await supabase
      .from('applications')
      .select('id')
      .eq('job_id', jobId)
      .eq('email', email)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing application:', checkError);
    }

    if (existingApp) {
      throw new Error('An application with this email already exists for this job');
    }

    // Create application record
    const { data: application, error: appError } = await supabase
      .from('applications')
      .insert({
        job_id: jobId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        status: 'pending'
      })
      .select()
      .single();

    if (appError) {
      console.error('Error creating application:', appError);
      throw new Error('Failed to submit application');
    }

    // Run AI screening if enabled
    try {
      const screeningResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/ai-screening`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        },
        body: JSON.stringify({
          applicationData: {
            applicationId: application.id,
            jobId,
            name,
            email,
            phone
          }
        })
      });

      if (screeningResponse.ok) {
        const screeningResult = await screeningResponse.json();
        console.log('AI screening completed:', screeningResult);

        // Update application with screening results
        if (screeningResult.screened) {
          await supabase
            .from('applications')
            .update({
              status: screeningResult.qualified ? 'screened' : 'rejected',
              ai_score: screeningResult.score,
              ai_feedback: screeningResult.feedback
            })
            .eq('id', application.id);
        }
      }
    } catch (screeningError) {
      console.error('AI screening failed, but application was still created:', screeningError);
    }

    // Schedule interview if application passed screening (or if screening is disabled)
    const { data: updatedApp, error: updateError } = await supabase
      .from('applications')
      .select('status')
      .eq('id', application.id)
      .single();

    const shouldScheduleInterview = !updateError && 
      (updatedApp.status === 'screened' || updatedApp.status === 'pending');

    if (shouldScheduleInterview) {
      // Update status to interview_scheduled
      await supabase
        .from('applications')
        .update({
          status: 'interview_scheduled',
          interview_date: new Date().toISOString()
        })
        .eq('id', application.id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        applicationId: application.id,
        status: shouldScheduleInterview ? 'interview_scheduled' : 'under_review',
        message: shouldScheduleInterview 
          ? 'Application submitted successfully! Interview scheduled.'
          : 'Application submitted successfully! Under review.',
        interviewReady: shouldScheduleInterview
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in submit-application function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});