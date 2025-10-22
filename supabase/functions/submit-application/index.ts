import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Secure origin allowlist  
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://shfmhmreawwfjbaeiogp.supabase.co'
];

// Hash PII for secure logging
const hashPII = async (data: string): Promise<string> => {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const getSecureHeaders = (origin?: string) => {
  const isAllowedOrigin = origin && allowedOrigins.includes(origin);
  return {
    'Access-Control-Allow-Origin': isAllowedOrigin ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Security-Policy': "default-src 'self'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  };
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const secureHeaders = getSecureHeaders(origin || undefined);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: secureHeaders });
  }

  try {
    const { 
      jobId, 
      name, 
      email, 
      phone, 
      accommodationNeeded,
      companyFromApplicant,
      jobTitleFromApplicant,
      adSource,
      referenceNumber,
      anonymousUserId, // Optional: for anonymous applications
    } = await req.json();

    console.log('Received application request:', { 
      jobId, 
      nameLength: name?.length || 0, 
      emailDomain: email?.split('@')[1] || 'unknown',
      hasPhone: !!phone,
      accommodationNeeded,
      hasCompanyInfo: !!companyFromApplicant,
      hasJobTitle: !!jobTitleFromApplicant,
    });

    // Enhanced input validation
    if (!jobId || !name || !email) {
      throw new Error('Job ID, name, and email are required');
    }

    // Validate applicant-provided job details
    if (!companyFromApplicant || companyFromApplicant.trim().length < 2) {
      throw new Error('Company name from application is required');
    }

    if (!jobTitleFromApplicant || jobTitleFromApplicant.trim().length < 2) {
      throw new Error('Job title from application is required');
    }

    if (!adSource || adSource.trim().length < 2) {
      throw new Error('Please indicate where you saw this job ad');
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

    // Enhanced rate limiting using new enhanced system with burst protection
    const { data: rateLimitCheck } = await supabase.rpc('check_enhanced_rate_limit', {
      p_identifier: email.trim().toLowerCase(),
      p_endpoint: 'application_submission',
      p_max_requests: 3,
      p_window_minutes: 1440, // 24 hours in minutes
      p_burst_limit: 5 // Allow small burst but strict daily limit
    });

    if (!rateLimitCheck) {
      // Log rate limit violation with enhanced audit trail (hash email for privacy)
      const emailHash = await hashPII(email.trim().toLowerCase());
      await supabase.rpc('log_suspicious_activity', {
        p_event_type: 'application_rate_limit_exceeded',
        p_identifier: clientIP,
        p_details: {
          email_hash: emailHash,
          endpoint: 'application_submission',
          user_agent: userAgent,
          reason: 'Exceeded application submission rate limit'
        }
      });
      
      throw new Error('Too many application attempts. Please try again in 24 hours.');
    }

    // Also check the existing rate limit for job-specific submissions
    const { data: jobRateLimitCheck } = await supabase.rpc('check_application_rate_limit', {
      p_identifier: email.trim().toLowerCase(),
      p_job_id: cleanJobId,
      p_max_attempts: 1, // Only one application per job per email
      p_window_minutes: 1440, // 24 hours in minutes
      p_block_minutes: 1440
    });

    if (!jobRateLimitCheck) {
      const emailJobHash = await hashPII(`${email.trim().toLowerCase()}_${cleanJobId}`);
      await supabase.from('data_protection_audit').insert({
        table_name: 'applications',
        operation: 'duplicate_application_attempt',
        ip_address: clientIP,
        user_agent: userAgent,
        data_hash: emailJobHash,
        blocked: true,
        reason: 'Duplicate application attempt for same job'
      });
      
      throw new Error('You have already applied for this position.');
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

    // Create application record with applicant-provided details
    // Support both authenticated and anonymous applications
    const { data: application, error: appError } = await supabase
      .from('applications')
      .insert({
        job_id: cleanJobId,
        user_id: null, // Will be set by auth or remain null for anonymous
        anonymous_user_id: anonymousUserId || null,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        status: 'pending',
        company_from_applicant: companyFromApplicant.trim(),
        job_title_from_applicant: jobTitleFromApplicant.trim(),
        ad_source: adSource.trim(),
        reference_number: referenceNumber?.trim() || null,
      })
      .select()
      .single();

    if (appError) {
      console.error('Error creating application:', appError);
      throw new Error('Failed to submit application');
    }

    console.log('Application created successfully:', { 
      applicationId: application.id, 
      status: application.status,
      jobId: cleanJobId 
    });

    // Log successful application submission with enhanced audit trail (hash email for privacy)
    const successEmailHash = await hashPII(email.trim().toLowerCase());
    await supabase.from('data_protection_audit').insert({
      table_name: 'applications',
      operation: 'successful_submission',
      ip_address: clientIP,
      user_agent: userAgent,
      data_hash: successEmailHash,
      blocked: false,
      reason: 'Valid application submission'
    });

    const logEmailHash = await hashPII(email.trim().toLowerCase());
    await supabase.from('application_security_log').insert({
      event_type: 'submission',
      identifier: logEmailHash,
      job_id: cleanJobId,
      application_id: application.id,
      ip_address: clientIP,
      user_agent: userAgent,
      event_details: { 
        application_status: 'created',
        name_length: name.trim().length,
        has_phone: !!phone,
        enhanced_validation: true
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
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false 
      }),
      {
        status: 500,
        headers: { ...secureHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
