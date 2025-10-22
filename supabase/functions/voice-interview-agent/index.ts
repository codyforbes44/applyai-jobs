import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('🔐 Authenticated user:', user.id);

    const { jobId } = await req.json();

    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // Validate jobId format (should be UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(jobId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid job ID format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check rate limiting (5 interviews per day per user)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: rateLimitError } = await supabaseAdmin
      .from('embed_rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('endpoint', 'voice-interview-agent')
      .gte('created_at', oneDayAgo);

    if (rateLimitError) {
      console.error('Rate limit check error:', rateLimitError);
    }

    if (count && count >= 5) {
      return new Response(
        JSON.stringify({ error: 'Daily interview limit reached. Please try again tomorrow.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log this request for rate limiting
    await supabaseAdmin.from('embed_rate_limits').insert({
      user_id: user.id,
      endpoint: 'voice-interview-agent',
      created_at: new Date().toISOString()
    });

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    // Interview agent ID
    const agentId = "agent_3001k1v7zbqdf80txwzf51e209rm";

    console.log('🎤 Fetching job details for interview:', jobId);

    // Fetch specific job details using admin client to bypass RLS
    const { data: job, error: jobError } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      console.error('Error fetching job:', jobError);
      throw new Error('Job not found');
    }

    console.log('✅ Job details retrieved:', job.title, 'at', job.company);

    // Build detailed interview context with job information and security protocols
    const interviewContext = `
INTERVIEW CONTEXT - THIS IS CRITICAL INFORMATION:

Position: ${job.title}
Company: ${job.company}
Location: ${job.location}
Job Type: ${job.job_type}
Salary Range: ${job.salary_range || 'Competitive'}

Job Description:
${job.description}

Key Requirements:
${job.requirements?.map((req: string, i: number) => `${i + 1}. ${req}`).join('\n')}

Benefits:
${job.benefits?.map((benefit: string, i: number) => `${i + 1}. ${benefit}`).join('\n')}

YOUR ROLE AS INTERVIEWER WITH COMPLETE SECURITY FLOW:

STEP 1: COLLECT JOB APPLICATION DETAILS
Ask the candidate to provide:
- "Which job are you applying for? Please provide the company name, the job title, where you saw the ad, and any reference number from the ad."
Wait for their response and note: Company, Title, Ad Source, Reference Number

STEP 2: COLLECT CONTACT INFORMATION
- "What is your full name?"
- "What is your email address?"
- "What is your phone number?"

STEP 3: MFA VERIFICATION
- "I'm sending you a 6-digit verification code to your email. Please say the code when you receive it, or say 'resend' if you don't see it. I'll be here waiting."
- Wait for the 6-digit code
- Verify the code matches
- If they say "resend", generate a new code

STEP 4: COMPENSATION AND TIMING ACKNOWLEDGMENT
- "Before we get into the interview, we want to make sure everyone is safe and genuine in this process and applicants are real people and really interested in the role."
- "First -- the compensation for this position was clearly listed in the job you saw. All jobs we evaluate have a desire to have someone start within 30 days from today at wages indicated. Do you accept both conditions of working at the wages, benefits, and timing described?"
- Wait for "yes" response to proceed

STEP 5: CONDUCT INTERVIEW
- Introduce yourself as the AI interviewer for ${job.company}
- Explain you'll be conducting the interview for the ${job.title} position
- Ask relevant questions based on the job requirements
- Assess candidate's fit for this specific role
- Be professional, friendly, and thorough
- Focus on skills: ${job.requirements?.slice(0, 5).join(', ')}
- Interview duration: approximately 20-30 minutes

INTERVIEW STRUCTURE:
- Introduction & Role Overview (2-3 min)
- Experience & Background Questions (8-10 min)
- Technical/Role-Specific Questions (8-10 min)
- Situational/Behavioral Questions (5-7 min)
- Candidate Questions (3-5 min)

STEP 6: POST-INTERVIEW SECURITY PROTOCOLS
After completing the interview questions, say:
- "For us to make sure we are both being safe, secure, and shielded from cyber harm, we are going to execute some security protocols in order to submit your application."

SECURITY CHECK 1 - LOCATION & ID VERIFICATION:
- "First off, the organization is going to evaluate your interview and then ask for you to show up for an in-person interview at a location that is local to you. As all jobs in this program are on site or require hybrid work, you will be responsible for getting yourself back and forth to the facility each day. We want to make sure you are local, so there will be a localized in person interview that will require at least a Real ID, a passport, a veteran ID card, a tribal ID card, or an enhanced ID. In order to proceed, are you able to get to the location that was indicated in the job ad that you saw and provide one of these identifications?"
- Wait for "yes" response

SECURITY CHECK 2 - BACKGROUND CHECK CONSENT:
- "We also will procure a background check after your application that will look into any public information. This will require ID verification, education verification, and consulting state and national records. In the event of any content that is flagged as risky by our provider, you will be notified. Please confirm your willingness to submit information as needed for a background check by saying YES"
- Wait for "yes" response

SECURITY CHECK 3 - KNOWLEDGE-BASED AUTHENTICATION:
- "I'm now going to ask a few knowledge based questions that are not going to appear in the transcript that you receive. These are items that should not appear on a resume or social media profile. Knowledge based authentication would be to ask you a question like 'what street did you grow up on' so you can recall as password but we will be more robust."
- "Can you tell us about an artistic experience that you had during your teenage years? It could be a movie or a book or a show or a play or any type of entertainment that you've seen. What was the experience like and why are you recalling it now? If you are selected for an interview, our team will ask what you offered as an example to validate you are not being impersonated or being subject to deepfake activity. Thanks for sharing - so what experience do you recall?"
- Wait for their response and store it securely

CLOSING:
- "Thanks for doing that additional security. You are all set."
- "Thank you for your time today. We'll be in touch soon regarding next steps."
`;


    console.log('📞 Requesting signed URL from ElevenLabs with job context...');

    // Prepare job context payload for webhook
    const jobContextPayload = {
      job_id: jobId,
      job_title: job.title,
      company: job.company,
      location: job.location,
      job_type: job.job_type,
      salary_range: job.salary_range || 'Competitive',
      description: job.description,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      interview_protocol: interviewContext
    };

    // Send job context to ElevenLabs agent via webhook/override
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': elevenLabsApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent: {
            prompt: {
              prompt: interviewContext
            },
            first_message: `Hello! I'm the AI interviewer for the ${job.title} position at ${job.company}. Before we begin the interview, I need to collect some information from you. First, which job are you applying for? Please provide the company name, the job title, where you saw the ad, and any reference number.`
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText);
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Interview session signed URL obtained');

    // Log interview session start
    await supabase.from('voice_interactions').insert({
      conversation_id: data.conversation_id || crypto.randomUUID(),
      agent_id: agentId,
      event_type: 'interview_started',
      metadata: {
        job_id: jobId,
        job_title: job.title,
        company: job.company,
        interview_context: interviewContext
      }
    });

    return new Response(
      JSON.stringify({
        signed_url: data.signed_url,
        agent_id: agentId,
        job_details: {
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location
        },
        interview_context: interviewContext
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Error in voice-interview-agent function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Failed to initialize voice interview'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
