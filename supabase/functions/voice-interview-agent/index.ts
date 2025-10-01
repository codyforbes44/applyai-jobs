import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { jobId } = await req.json();

    if (!jobId) {
      throw new Error('Job ID is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    const agentId = Deno.env.get('ELEVENLABS_AGENT_ID');

    if (!elevenLabsApiKey || !agentId) {
      throw new Error('ElevenLabs credentials not configured');
    }

    console.log('🎤 Fetching job details for interview:', jobId);

    // Fetch specific job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      console.error('Error fetching job:', jobError);
      throw new Error('Job not found');
    }

    console.log('✅ Job details retrieved:', job.title, 'at', job.company);

    // Build detailed interview context with job information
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

YOUR ROLE AS INTERVIEWER:
1. Introduce yourself as the AI interviewer for ${job.company}
2. Explain you'll be conducting the interview for the ${job.title} position
3. Ask relevant questions based on the job requirements
4. Assess candidate's fit for this specific role
5. Be professional, friendly, and thorough
6. Focus on skills: ${job.requirements?.slice(0, 5).join(', ')}
7. Interview duration: approximately 20-30 minutes
8. Conclude by thanking the candidate and explaining next steps

INTERVIEW STRUCTURE:
- Introduction & Role Overview (2-3 min)
- Experience & Background Questions (8-10 min)
- Technical/Role-Specific Questions (8-10 min)
- Situational/Behavioral Questions (5-7 min)
- Candidate Questions & Closing (3-5 min)
`;

    console.log('📞 Requesting signed URL from ElevenLabs with job context...');

    // Get signed URL from ElevenLabs with job context
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': elevenLabsApiKey,
        },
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
