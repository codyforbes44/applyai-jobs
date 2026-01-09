import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Input validation and sanitization
    const requestData = await req.json();
    const { applicationId, jobId, isAnonymous, answers, sessionData } = requestData;

    // Allow anonymous users or valid application IDs
    if (!isAnonymous && (!applicationId || typeof applicationId !== 'string' || applicationId.length > 36)) {
      return new Response(
        JSON.stringify({ error: 'Invalid application ID' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Valid answers are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Sanitize answers data
    const sanitizedAnswers = answers.slice(0, 20).map((answer: any) => ({
      text: typeof answer.text === 'string' ? answer.text.slice(0, 5000) : '',
      duration: typeof answer.duration === 'number' ? Math.min(answer.duration, 300) : 0
    }));

    // Initialize Supabase client - JWT verification is handled by platform
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Handle anonymous users by creating a temporary application
    let actualApplicationId = applicationId;
    
    if (isAnonymous) {
      console.log('Creating anonymous application for interview...');
      const { data: tempApp, error: tempAppError } = await supabase
        .from('applications')
        .insert({
          job_id: jobId || null,
          status: 'interviewed',
          name: 'Anonymous User',
          email: `anonymous_${Date.now()}@temp.local`,
          is_anonymous: true
        })
        .select()
        .single();
        
      if (tempAppError) {
        console.error('Failed to create anonymous application:', tempAppError);
        throw new Error('Failed to create anonymous application');
      }
      
      actualApplicationId = tempApp.id;
      console.log('Created anonymous application:', actualApplicationId);
    }

    // Get AI settings to determine which provider to use
    const { data: aiSettings, error: settingsError } = await supabase
      .from('ai_settings')
      .select('*')
      .single();

    if (settingsError) {
      console.error('Error fetching AI settings:', settingsError);
      throw new Error('Failed to get AI settings');
    }

    // Get application details
    const { data: application, error: appError } = await supabase
      .from('applications')
      .select(`
        *,
        jobs(title, description, requirements)
      `)
      .eq('id', actualApplicationId)
      .single();

    if (appError) {
      console.error('Error fetching application:', appError);
      throw new Error('Failed to get application details');
    }

    // Get interview questions from database
    const { data: questions, error: questionsError } = await supabase
      .from('interview_questions')
      .select('*')
      .eq('is_active', true)
      .order('created_at');

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
      throw new Error('Failed to get interview questions');
    }

    // Prepare evaluation prompt
    const evaluationPrompt = `
You are an expert HR interviewer evaluating a candidate's interview responses. 

Job Details:
- Position: ${application.jobs.title}
- Description: ${application.jobs.description}
- Requirements: ${application.jobs.requirements.join(', ')}

Candidate: ${application.name}
Email: ${application.email}

Interview Answers:
${sanitizedAnswers.map((answer: any, index: number) => `
Question ${index + 1}: ${questions[index]?.question_text || 'Unknown question'}
Answer: ${answer.text}
Duration: ${answer.duration}s
`).join('\n')}

Please evaluate this candidate on a scale of 0-100 based on:
1. Technical competency and relevant experience
2. Communication skills and clarity of responses
3. Problem-solving approach and critical thinking
4. Cultural fit and motivation
5. Overall suitability for the role

Provide:
1. An overall score (0-100)
2. Detailed feedback covering strengths and areas for improvement
3. Specific recommendations for hiring decision

Format your response as JSON:
{
  "score": <number>,
  "feedback": "<detailed feedback>",
  "strengths": ["<strength1>", "<strength2>", ...],
  "improvements": ["<improvement1>", "<improvement2>", ...],
  "recommendation": "<hire/consider/reject with reasoning>"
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
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 1500,
          messages: [
            {
              role: 'user',
              content: evaluationPrompt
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
          model: 'grok-2',
          messages: [
            {
              role: 'system',
              content: 'You are an expert HR interviewer. Provide detailed, constructive feedback on interview responses.'
            },
            {
              role: 'user',
              content: evaluationPrompt
            }
          ],
          max_tokens: 1500,
          temperature: 0.3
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
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are an expert HR interviewer. Provide detailed, constructive feedback on interview responses.'
            },
            {
              role: 'user',
              content: evaluationPrompt
            }
          ],
          max_tokens: 1500,
          temperature: 0.3
        }),
      });

      if (!openaiResponse.ok) {
        throw new Error(`OpenAI API error: ${await openaiResponse.text()}`);
      }

      const openaiData = await openaiResponse.json();
      aiResponse = openaiData.choices[0].message.content;
    }

    // Parse AI response with retry logic
    let evaluation;
    let parseAttempts = 0;
    const maxParseAttempts = 2;
    
    while (parseAttempts < maxParseAttempts) {
      try {
        // Try to extract JSON from the response
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          evaluation = JSON.parse(jsonMatch[0]);
          break;
        }
        throw new Error('No JSON found in response');
      } catch (e) {
        parseAttempts++;
        if (parseAttempts >= maxParseAttempts) {
          console.error('Failed to parse AI response after retries:', e);
          
          // Log for admin review
          await supabase.from('error_logs').insert({
            error_type: 'ai_parse_failure',
            error_message: 'Failed to parse AI interview evaluation response',
            context: { 
              applicationId: actualApplicationId, 
              aiProvider: aiSettings.default_ai_provider,
              responsePreview: aiResponse?.substring(0, 200) 
            },
            severity: 'warning'
          });
          
          // Provide fallback with review flag
          evaluation = {
            score: null,
            feedback: 'Your interview responses are being reviewed. Our team will provide detailed feedback within 24-48 hours.',
            strengths: [],
            improvements: [],
            recommendation: 'Pending manual review',
            requiresManualReview: true
          };
        }
      }
    }

    // Create interview session record
    const { data: session, error: sessionError } = await supabase
      .from('interview_sessions')
      .insert({
        application_id: actualApplicationId,
        status: 'completed',
        score: evaluation.score,
        feedback: evaluation.feedback,
        duration_minutes: Math.round((sessionData?.totalDuration || 2400) / 60),
        started_at: sessionData?.startedAt || new Date().toISOString(),
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (sessionError) {
      console.error('Error creating session:', sessionError);
      throw new Error('Failed to create interview session');
    }

    // Store AI analysis results
    const { error: analysisError } = await supabase
      .from('ai_analysis_results')
      .insert({
        application_id: actualApplicationId,
        ai_provider: aiSettings.default_ai_provider,
        analysis_type: 'interview_evaluation',
        score: evaluation.score,
        feedback: evaluation.feedback,
        raw_response: evaluation
      });

    if (analysisError) {
      console.error('Error storing analysis:', analysisError);
    }

    // Update application status and score
    const { error: updateError } = await supabase
      .from('applications')
      .update({
        status: 'interviewed',
        ai_score: evaluation.score,
        ai_feedback: evaluation.feedback
      })
      .eq('id', actualApplicationId);

    if (updateError) {
      console.error('Error updating application:', updateError);
      throw new Error('Failed to update application');
    }

    return new Response(
      JSON.stringify({
        success: true,
        sessionId: session.id,
        applicationId: actualApplicationId,
        isAnonymous: isAnonymous || false,
        score: evaluation.score,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        recommendation: evaluation.recommendation
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in ai-interview function:', error);
    // Generic error message to prevent information disclosure
    return new Response(
      JSON.stringify({ 
        error: 'An error occurred processing your interview. Please try again.',
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});