import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ATSHandoffRequest {
  interview_id: string;
  application_id: string;
  job_id: string;
  candidate_data: {
    name: string;
    email: string;
    phone?: string;
  };
  interview_completed_at: string;
  redirect_url?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse request body
    const payload: ATSHandoffRequest = await req.json();
    console.log('ATS Partner handoff received:', {
      interview_id: payload.interview_id,
      application_id: payload.application_id,
      job_id: payload.job_id
    });

    // Validate required fields
    if (!payload.interview_id || !payload.application_id || !payload.job_id) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing required fields: interview_id, application_id, job_id' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Fetch interview session data
    const { data: interviewData, error: interviewError } = await supabase
      .from('interview_sessions')
      .select(`
        id,
        status,
        score,
        feedback,
        completed_at,
        duration_minutes,
        application_id
      `)
      .eq('id', payload.interview_id)
      .single();

    if (interviewError || !interviewData) {
      console.error('Interview not found:', interviewError);
      return new Response(
        JSON.stringify({ error: 'Interview session not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Fetch application data
    const { data: applicationData, error: applicationError } = await supabase
      .from('applications')
      .select(`
        id,
        name,
        email,
        phone,
        job_id,
        status,
        ai_score,
        ai_feedback,
        created_at
      `)
      .eq('id', payload.application_id)
      .single();

    if (applicationError || !applicationData) {
      console.error('Application not found:', applicationError);
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Fetch job data
    const { data: jobData, error: jobError } = await supabase
      .from('jobs')
      .select('id, title, company, description, requirements')
      .eq('id', payload.job_id)
      .single();

    if (jobError || !jobData) {
      console.error('Job not found:', jobError);
      return new Response(
        JSON.stringify({ error: 'Job not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create ATS partner handoff record
    const handoffPayload = {
      interview_id: payload.interview_id,
      application_id: payload.application_id,
      job_id: payload.job_id,
      candidate_data: {
        name: applicationData.name,
        email: applicationData.email,
        phone: applicationData.phone,
        applied_at: applicationData.created_at
      },
      interview_data: {
        status: interviewData.status,
        score: interviewData.score,
        feedback: interviewData.feedback,
        completed_at: interviewData.completed_at,
        duration_minutes: interviewData.duration_minutes
      },
      job_data: {
        title: jobData.title,
        company: jobData.company
      },
      handoff_status: 'pending',
      redirect_url: payload.redirect_url || null,
      created_at: new Date().toISOString()
    };

    const { data: handoffData, error: handoffError } = await supabase
      .from('ats_partner_handoffs')
      .insert([handoffPayload])
      .select()
      .single();

    if (handoffError) {
      console.error('Failed to create handoff record:', handoffError);
      return new Response(
        JSON.stringify({ error: 'Failed to create handoff record' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('ATS partner handoff created:', handoffData.id);

    // Generate partner redirect URL with pre-filled data
    const partnerRedirectUrl = payload.redirect_url || `${Deno.env.get('SITE_URL')}/ats-partner-redirect`;
    const redirectParams = new URLSearchParams({
      handoff_id: handoffData.id,
      candidate_name: applicationData.name,
      candidate_email: applicationData.email,
      job_title: jobData.title,
      company: jobData.company,
      interview_score: interviewData.score?.toString() || '0'
    });

    return new Response(
      JSON.stringify({
        success: true,
        handoff_id: handoffData.id,
        redirect_url: `${partnerRedirectUrl}?${redirectParams.toString()}`,
        message: 'Candidate data successfully handed off to ATS partner'
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('ATS partner webhook error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
