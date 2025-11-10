import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, handleCORS } from '../_shared/cors.ts';
import { getAISettings, getAIResponse } from '../_shared/aiProvider.ts';
import { createSupabaseClient } from '../_shared/supabase-client.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    const { jobId, jobCategory } = await req.json();

    if (!jobId) {
      console.error('Missing required parameter: jobId');
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Job ID is required. Please apply to a job first.',
          code: 'MISSING_JOB_ID'
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }

    console.log('Fetching interview questions for job:', jobId, 'category:', jobCategory);

    // Initialize Supabase client
    const supabase = createSupabaseClient();

    // Get AI settings
    const aiSettings = await getAISettings(supabase);

    // Get job details
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (jobError) {
      console.error('Error fetching job:', jobError);
      throw new Error('Failed to get job details');
    }

    // Get relevant questions from database
    let questionsQuery = supabase
      .from('interview_questions')
      .select('*')
      .eq('is_active', true);

    // Filter by job category if provided
    if (jobCategory) {
      questionsQuery = questionsQuery.or(`job_category.eq.${jobCategory},job_category.eq.All`);
    } else {
      questionsQuery = questionsQuery.eq('job_category', 'All');
    }

    const { data: dbQuestions, error: questionsError } = await questionsQuery
      .order('question_type')
      .limit(8);

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
      throw new Error('Failed to get interview questions');
    }

    // If we don't have enough questions, generate additional ones using AI
    let allQuestions = dbQuestions || [];
    
    if (allQuestions.length < 5) {
      console.log('Generating additional questions using AI...');
      
      const generationPrompt = `
Generate ${5 - allQuestions.length} additional interview questions for this position:

Job Title: ${job.title}
Company: ${job.company}
Description: ${job.description}
Requirements: ${job.requirements.join(', ')}

The questions should be:
- Professional and relevant to the role
- Mix of behavioral, technical, and situational questions
- Appropriate difficulty level for the position
- Clear and concise

Current questions already in use:
${allQuestions.map(q => `- ${q.question_text}`).join('\n')}

Format your response as a JSON array of questions:
[
  {
    "question_text": "Question here",
    "question_type": "behavioral|technical|situational|general",
    "difficulty_level": "easy|medium|hard",
    "estimated_time": 300
  }
]
`;

      try {
        // Use shared AI provider utility
        const aiResponse = await getAIResponse(
          aiSettings.default_ai_provider,
          [
            {
              role: 'system',
              content: 'You are an expert HR interviewer. Generate relevant, professional interview questions.'
            },
            {
              role: 'user',
              content: generationPrompt
            }
          ],
          { maxTokens: 1000, temperature: 0.7 }
        );

        // Parse and add generated questions
        if (aiResponse.success) {
          const generatedQuestions = JSON.parse(aiResponse.content);
          if (Array.isArray(generatedQuestions)) {
            allQuestions = [...allQuestions, ...generatedQuestions.map(q => ({
              ...q,
              id: `generated_${Date.now()}_${Math.random()}`,
              generated: true
            }))];
          }
        }
      } catch (e) {
        console.error('Failed to generate questions with AI:', e);
        // Continue with existing questions
      }
    }

    // Ensure we have a good mix of question types
    const questionTypes = ['general', 'behavioral', 'technical', 'situational'];
    const balancedQuestions: any[] = [];
    
    // Add at least one of each type if available
    for (const type of questionTypes) {
      const typeQuestions = allQuestions.filter(q => q.question_type === type);
      if (typeQuestions.length > 0) {
        balancedQuestions.push(typeQuestions[0]);
      }
    }
    
    // Fill remaining slots with other questions
    const remainingQuestions = allQuestions.filter(q => !balancedQuestions.includes(q));
    while (balancedQuestions.length < Math.min(aiSettings.interview_duration / 8, 6) && remainingQuestions.length > 0) {
      balancedQuestions.push(remainingQuestions.shift());
    }

    // Add time limits based on difficulty and type
    const questionsWithTiming = balancedQuestions.map(q => ({
      ...q,
      timeLimit: q.estimated_time || getTimeLimit(q.question_type, q.difficulty_level)
    }));

    return new Response(
      JSON.stringify({
        success: true,
        questions: questionsWithTiming,
        totalEstimatedTime: questionsWithTiming.reduce((sum, q) => sum + q.timeLimit, 0),
        interviewDuration: aiSettings.interview_duration,
        voiceEnabled: aiSettings.voice_enabled
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in get-interview-questions function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function getTimeLimit(questionType: string, difficultyLevel: string): number {
  const baseTimes = {
    general: 300,      // 5 minutes
    behavioral: 420,   // 7 minutes
    technical: 600,    // 10 minutes
    situational: 480   // 8 minutes
  };
  
  const difficultyMultipliers = {
    easy: 0.8,
    medium: 1.0,
    hard: 1.3
  };
  
  const baseTime = baseTimes[questionType as keyof typeof baseTimes] || 300;
  const multiplier = difficultyMultipliers[difficultyLevel as keyof typeof difficultyMultipliers] || 1.0;
  
  return Math.round(baseTime * multiplier);
}
