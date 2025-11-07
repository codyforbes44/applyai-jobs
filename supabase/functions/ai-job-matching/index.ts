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
    const { candidateProfile, jobRequirements } = await req.json();

    if (!candidateProfile || !jobRequirements) {
      throw new Error('Candidate profile and job requirements are required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get AI settings
    const { data: aiSettings } = await supabase
      .from('ai_settings')
      .select('*')
      .single();

    const matchingPrompt = `
You are an expert HR data scientist specializing in candidate-job matching using advanced analytics.

CANDIDATE PROFILE:
- Name: ${candidateProfile.name}
- Email: ${candidateProfile.email}
- Experience: ${candidateProfile.experience || 'Not specified'}
- Skills: ${candidateProfile.skills?.join(', ') || 'Not specified'}
- Education: ${candidateProfile.education || 'Not specified'}
- Previous Roles: ${candidateProfile.previousRoles || 'Not specified'}

JOB REQUIREMENTS:
- Position: ${jobRequirements.title}
- Company: ${jobRequirements.company}
- Required Skills: ${jobRequirements.requirements?.join(', ') || 'Not specified'}
- Experience Level: ${jobRequirements.experience_level || 'Not specified'}
- Industry: ${jobRequirements.industry || 'Not specified'}
- Location: ${jobRequirements.location || 'Not specified'}

Perform a comprehensive matching analysis considering:

1. SKILLS ALIGNMENT (40% weight)
   - Technical skills overlap
   - Transferable skills potential
   - Skill gap analysis

2. EXPERIENCE RELEVANCE (30% weight)
   - Years of relevant experience
   - Industry experience
   - Role progression

3. CULTURAL & SOFT SKILLS FIT (20% weight)
   - Communication style alignment
   - Work environment preferences
   - Growth mindset indicators

4. GROWTH POTENTIAL (10% weight)
   - Learning agility
   - Career trajectory
   - Adaptability indicators

Provide detailed scoring (0-100) for each dimension and overall match score.

Format response as JSON:
{
  "overallMatch": <0-100>,
  "skillsMatch": <0-100>,
  "experienceMatch": <0-100>,
  "culturalFit": <0-100>,
  "keyInsights": [
    "Primary insight about candidate fit",
    "Secondary insight about growth potential",
    "Risk factors or concerns"
  ],
  "recommendations": [
    "Specific recommendation for hiring decision",
    "Development areas if hired",
    "Interview focus areas"
  ],
  "confidence": <0-100>,
  "reasoning": "Detailed explanation of the matching logic"
}`;

    let aiResponse;

    if (aiSettings?.default_ai_provider === 'anthropic') {
      const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{
            role: 'user',
            content: matchingPrompt
          }]
        })
      });

      if (!anthropicResponse.ok) {
        throw new Error(`Anthropic API error: ${await anthropicResponse.text()}`);
      }

      const anthropicData = await anthropicResponse.json();
      aiResponse = anthropicData.content[0].text;
    } else if (aiSettings?.default_ai_provider === 'xai') {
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
              content: 'You are an expert HR data scientist. Provide precise, analytical job-candidate matching with quantitative insights.'
            },
            {
              role: 'user',
              content: matchingPrompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.1
        }),
      });

      if (!xaiResponse.ok) {
        throw new Error(`xAI API error: ${await xaiResponse.text()}`);
      }

      const xaiData = await xaiResponse.json();
      aiResponse = xaiData.choices[0].message.content;
    } else {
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
              content: 'You are an expert HR data scientist. Provide precise, analytical job-candidate matching with quantitative insights.'
            },
            {
              role: 'user',
              content: matchingPrompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.1
        }),
      });

      if (!openaiResponse.ok) {
        throw new Error(`OpenAI API error: ${await openaiResponse.text()}`);
      }

      const openaiData = await openaiResponse.json();
      aiResponse = openaiData.choices[0].message.content;
    }

    let matchingResult;
    try {
      matchingResult = JSON.parse(aiResponse);
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      matchingResult = {
        overallMatch: 50,
        skillsMatch: 50,
        experienceMatch: 50,
        culturalFit: 50,
        keyInsights: ['Analysis completed with limited data'],
        recommendations: ['Manual review recommended'],
        confidence: 30,
        reasoning: 'Automated analysis with fallback scoring'
      };
    }

    return new Response(JSON.stringify(matchingResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-job-matching function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
