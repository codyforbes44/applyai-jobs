
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { jobId, name, email, phone, accommodationNeeded } = await req.json();

    console.log('Received application request:', { jobId, name, email, phone, accommodationNeeded });

    // Enhanced input validation
    if (!jobId || !name || !email) {
      throw new Error('Job ID, name, and email are required');
    }

    // Validate email format
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      throw new Error('Invalid email format');
    }

    // Validate name length
    if (name.trim().length < 2 || name.trim().length > 100) {
      throw new Error('Name must be between 2 and 100 characters');
    }

    // Validate phone if provided
    if (phone && phone.trim().length < 10) {
      throw new Error('Phone number must be at least 10 digits');
    }

    // Clean and validate job ID - remove any colon prefix and validate UUID format
    const cleanJobId = jobId.replace(/^:/, '');
    console.log('Cleaned job ID:', cleanJobId);
    
    if (!isValidUUID(cleanJobId)) {
      throw new Error('Invalid job ID format');
    }

    // Get client IP and user agent for rate limiting and logging
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                    req.headers.get('x-real-ip') || 
                    'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check rate limiting using email as primary identifier
    const { data: rateLimitCheck } = await supabase.rpc('check_application_rate_limit', {
      p_identifier: email.trim().toLowerCase(),
      p_job_id: cleanJobId,
      p_max_attempts: 3,
      p_window_minutes: 60,
      p_block_minutes: 120
    });

    if (!rateLimitCheck) {
      // Log rate limit violation
      await supabase.from('application_security_log').insert({
        event_type: 'rate_limit',
        identifier: email.trim().toLowerCase(),
        job_id: cleanJobId,
        ip_address: clientIP,
        user_agent: userAgent,
        event_details: { 
          reason: 'Too many applications from this email',
          window_minutes: 60,
          max_attempts: 3
        }
      });
      
      throw new Error('Too many application attempts. Please try again later.');
    }

    // Verify job exists and is active
    console.log('Looking for job with ID:', cleanJobId);
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', cleanJobId)
      .eq('status', 'active')
      .single();

    console.log('Job query result:', { job, jobError });

    if (jobError) {
      console.error('Job query error:', jobError);
      throw new Error('Job not found or not active');
    }

    if (!job) {
      throw new Error('Job not found or not active');
    }

    // Check for existing application
    const { data: existingApp, error: checkError } = await supabase
      .from('applications')
      .select('id')
      .eq('job_id', cleanJobId)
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
        job_id: cleanJobId,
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

    console.log('Application created successfully:', application);

    // Log successful application submission
    await supabase.from('application_security_log').insert({
      event_type: 'submission',
      identifier: email.trim().toLowerCase(),
      job_id: cleanJobId,
      application_id: application.id,
      ip_address: clientIP,
      user_agent: userAgent,
      event_details: { 
        application_status: 'created',
        name_length: name.trim().length,
        has_phone: !!phone
      }
    });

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
            jobId: cleanJobId,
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
