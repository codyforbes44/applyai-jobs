import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-elevenlabs-signature',
};

/**
 * Outbound webhook to deliver job context to ElevenLabs voice agent
 * This endpoint can be called by ElevenLabs during a conversation to fetch job details
 */
Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('📨 ElevenLabs job context webhook called');

    const body = await req.json();
    console.log('📨 Webhook received with body:', JSON.stringify(body, null, 2));

    const { job_id, conversation_id } = body;

    if (!job_id) {
      console.error('❌ Webhook called without job_id. Body:', body);
      return new Response(
        JSON.stringify({ 
          error: 'job_id is required',
          received_params: Object.keys(body),
          hint: 'Ensure job_id is passed as a variable in the signed URL request'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate job_id format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(job_id)) {
      return new Response(
        JSON.stringify({ error: 'Invalid job_id format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create admin Supabase client to fetch job details
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    console.log('🔍 Fetching job details for:', job_id);

    // Fetch job details
    const { data: job, error: jobError } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', job_id)
      .single();

    if (jobError || !job) {
      console.error('Error fetching job:', jobError);
      return new Response(
        JSON.stringify({ error: 'Job not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Job details retrieved for webhook:', job.title, 'at', job.company);

    // Fetch interview questions for this job
    console.log('🔍 Fetching interview questions...');
    const { data: questions, error: questionsError } = await supabaseAdmin
      .from('interview_questions')
      .select('*')
      .eq('is_active', true)
      .or(`job_category.eq.${job.category || 'All'},job_category.eq.All`)
      .order('question_type')
      .limit(6);

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
    }

    console.log(`✅ Retrieved ${questions?.length || 0} interview questions`);

    // Build comprehensive job context for the agent
    const jobContext = {
      position: job.title,
      company: job.company,
      location: job.location,
      job_type: job.job_type,
      salary_range: job.salary_range || 'Competitive',
      description: job.description,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      
      // Compensation details for acknowledgment
      compensation_details: {
        salary_range: job.salary_range || 'Competitive compensation as advertised',
        benefits_summary: job.benefits?.join(', ') || 'Full benefits package',
        start_requirement: '30 days from offer acceptance',
        work_arrangement: job.job_type || 'On-site/Hybrid'
      },

      // Structured interview protocol
      interview_protocol: {
        steps: [
          {
            step: 1,
            name: "Job Application Details",
            prompt: "Ask: company name, exact job title, where they saw the ad, and reference number."
          },
          {
            step: 2,
            name: "Contact Information",
            prompt: "Collect: full name, email address, and phone number."
          },
          {
            step: 3,
            name: "MFA Verification",
            prompt: "Send 6-digit code to email. Wait for verification. Allow 'resend' if needed. Required before proceeding."
          },
          {
            step: 4,
            name: "Compensation Acknowledgment",
            prompt: "Confirm acceptance of: wages as advertised, benefits package, and 30-day start timing. Required: YES response."
          },
          {
            step: 5,
            name: "Conduct Interview",
            duration_minutes: "15-20",
            focus_areas: job.requirements?.slice(0, 5) || []
          },
          {
            step: 6,
            name: "Post-Interview Security Protocols",
            checks: [
              {
                name: "Location & ID Verification",
                prompt: "Confirm ability to travel to job location and provide valid ID (Real ID, passport, veteran ID, tribal ID, or enhanced license)."
              },
              {
                name: "Background Check Consent",
                prompt: "Obtain consent for background check including ID verification, education verification, and record checks."
              },
              {
                name: "Knowledge-Based Authentication",
                prompt: "Ask about teenage artistic experience (movie, book, concert, etc.). Record full answer for identity verification. Flag as sensitive/encrypted."
              }
            ]
          }
        ]
      },

      // Quick reference for the agent
      key_requirements: job.requirements?.slice(0, 5) || [],
      key_benefits: job.benefits?.slice(0, 3) || [],

      // Interview questions from database
      interview_questions: questions?.map((q, index) => ({
        sequence: index + 1,
        id: q.id,
        text: q.question_text,
        type: q.question_type,
        difficulty: q.difficulty_level,
        estimated_time_seconds: q.estimated_time || 300,
        follow_up_prompt: `After the candidate answers, acknowledge their response and naturally transition to the next question.`
      })) || [],

      // Question statistics
      total_questions: questions?.length || 0,
      estimated_interview_time_minutes: Math.ceil((questions?.reduce((sum, q) => sum + (q.estimated_time || 300), 0) || 1800) / 60)
    };

    // Log webhook delivery
    if (conversation_id) {
      await supabaseAdmin.from('voice_interactions').insert({
        conversation_id: conversation_id,
        event_type: 'webhook_job_context_delivered',
        metadata: {
          job_id: job_id,
          job_title: job.title,
          company: job.company,
          delivered_at: new Date().toISOString()
        }
      });
    }

    console.log('✅ Job context delivered to ElevenLabs agent');

    return new Response(
      JSON.stringify({
        success: true,
        job_context: jobContext,
        message: `Job context for ${job.title} at ${job.company} delivered successfully`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Error in elevenlabs-job-webhook:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Failed to deliver job context'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
