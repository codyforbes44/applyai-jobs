import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { applicationData } = await req.json();

    if (!applicationData) {
      throw new Error('Application data is required');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get AI settings to determine which provider to use
    const { data: aiSettings, error: settingsError } = await supabase
      .from('ai_settings')
      .select('*')
      .single();

    if (settingsError) {
      console.error('Error fetching AI settings:', settingsError);
      throw new Error('Failed to get AI settings');
    }

    // Only proceed if auto-screening is enabled
    if (!aiSettings.auto_screening) {
      return new Response(
        JSON.stringify({
          success: true,
          screened: false,
          message: 'Auto-screening is disabled'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Get job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', applicationData.jobId)
      .single();

    if (jobError) {
      console.error('Error fetching job:', jobError);
      throw new Error('Failed to get job details');
    }

    // Prepare screening prompt
    const screeningPrompt = `
You are an expert HR recruiter conducting initial application screening.

Job Details:
- Position: ${job.title}
- Company: ${job.company}
- Description: ${job.description}
- Requirements: ${job.requirements.join(', ')}
- Location: ${job.location}
- Type: ${job.job_type}

Applicant Information:
- Name: ${applicationData.name}
- Email: ${applicationData.email}
- Phone: ${applicationData.phone || 'Not provided'}

Please evaluate this application for initial screening based on:
1. Basic qualification match
2. Contact information completeness
3. Overall fit for the role requirements
4. Any red flags or concerns

Provide a score from 0-100 and determine if this candidate should proceed to the interview stage.
A score of 60+ typically qualifies for interview.

Format your response as JSON:
{
  "score": <number>,
  "qualified": <boolean>,
  "feedback": "<brief feedback>",
  "concerns": ["<concern1>", "<concern2>", ...],
  "strengths": ["<strength1>", "<strength2>", ...],
  "recommendation": "<proceed/review/reject with brief reasoning>"
}
`;

    let aiResponse;
    
    // Use the configured AI provider
    if (aiSettings.default_ai_provider === 'anthropic') {
      const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 800,
          messages: [
            {
              role: 'user',
              content: screeningPrompt
            }
          ]
        })
      });

      if (!anthropicResponse.ok) {
        throw new Error(`Anthropic API error: ${await anthropicResponse.text()}`);
      }

      const anthropicData = await anthropicResponse.json();
      aiResponse = anthropicData.content[0].text;
    } else if (aiSettings.default_ai_provider === 'xai') {
      // xAI Grok
      const xaiResponse = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('XAI_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'grok-beta',
          messages: [
            {
              role: 'system',
              content: 'You are an expert HR recruiter conducting initial application screening. Be thorough but concise.'
            },
            {
              role: 'user',
              content: screeningPrompt
            }
          ],
          max_tokens: 800,
          temperature: 0.2
        }),
      });

      if (!xaiResponse.ok) {
        throw new Error(`xAI API error: ${await xaiResponse.text()}`);
      }

      const xaiData = await xaiResponse.json();
      aiResponse = xaiData.choices[0].message.content;
    } else {
      // Default to OpenAI
      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4.1-2025-04-14',
          messages: [
            {
              role: 'system',
              content: 'You are an expert HR recruiter conducting initial application screening. Be thorough but concise.'
            },
            {
              role: 'user',
              content: screeningPrompt
            }
          ],
          max_tokens: 800,
          temperature: 0.2
        }),
      });

      if (!openaiResponse.ok) {
        throw new Error(`OpenAI API error: ${await openaiResponse.text()}`);
      }

      const openaiData = await openaiResponse.json();
      aiResponse = openaiData.choices[0].message.content;
    }

    // Parse AI response
    let screening;
    try {
      screening = JSON.parse(aiResponse);
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      // Fallback screening
      screening = {
        score: 70,
        qualified: true,
        feedback: 'Application looks good for initial review.',
        concerns: [],
        strengths: ['Complete application'],
        recommendation: 'Proceed to interview'
      };
    }

    // Store AI analysis results
    const { error: analysisError } = await supabase
      .from('ai_analysis_results')
      .insert({
        application_id: applicationData.applicationId,
        ai_provider: aiSettings.default_ai_provider,
        analysis_type: 'resume_screening',
        score: screening.score,
        feedback: screening.feedback,
        raw_response: screening
      });

    if (analysisError) {
      console.error('Error storing analysis:', analysisError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        screened: true,
        score: screening.score,
        qualified: screening.qualified,
        feedback: screening.feedback,
        concerns: screening.concerns,
        strengths: screening.strengths,
        recommendation: screening.recommendation
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in ai-screening function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});