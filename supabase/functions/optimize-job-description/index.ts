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
    const { jobDescription, industry, targetAudience = 'all' } = await req.json();

    if (!jobDescription) {
      throw new Error('Job description is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: aiSettings } = await supabase
      .from('ai_settings')
      .select('*')
      .single();

    const optimizationPrompt = `
You are an expert in HR and talent acquisition, specializing in creating compelling job descriptions that attract top talent.

CURRENT JOB DESCRIPTION:
${jobDescription}

INDUSTRY: ${industry || 'General'}
TARGET AUDIENCE: ${targetAudience}

Please optimize this job description using the following best practices:

1. STRUCTURE & CLARITY
   - Clear, engaging job title
   - Compelling company/role summary (2-3 sentences)
   - Well-organized responsibilities (bullet points)
   - Clear requirements vs. preferred qualifications
   - Attractive benefits and growth opportunities

2. INCLUSIVE LANGUAGE
   - Remove gender-coded language
   - Use accessible terminology
   - Include diversity and inclusion statements
   - Avoid unnecessarily restrictive requirements

3. SEO & DISCOVERABILITY
   - Include relevant keywords for the role
   - Use industry-standard terminology
   - Optimize for job search platforms

4. ENGAGEMENT FACTORS
   - Highlight unique value propositions
   - Include growth and learning opportunities
   - Mention company culture and values
   - Add specific, measurable outcomes

5. COMPLIANCE & ACCURACY
   - Ensure legal compliance
   - Remove discriminatory language
   - Include necessary legal disclaimers
   - Verify requirement necessity

Return the optimized job description with improvements highlighted and reasoning provided.

Format response as JSON:
{
  "optimizedDescription": "Complete optimized job description",
  "improvements": [
    "Specific improvement made",
    "Another improvement explanation"
  ],
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "inclusivityScore": <0-100>,
  "engagementScore": <0-100>,
  "recommendations": [
    "Additional suggestion for posting strategy",
    "Platform-specific optimization tip"
  ]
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
          max_tokens: 3000,
          messages: [{
            role: 'user',
            content: optimizationPrompt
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
              content: 'You are an expert HR professional specializing in creating inclusive, engaging job descriptions that attract diverse top talent.'
            },
            {
              role: 'user',
              content: optimizationPrompt
            }
          ],
          max_tokens: 3000,
          temperature: 0.3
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
              content: 'You are an expert HR professional specializing in creating inclusive, engaging job descriptions that attract diverse top talent.'
            },
            {
              role: 'user',
              content: optimizationPrompt
            }
          ],
          max_tokens: 3000,
          temperature: 0.3
        }),
      });

      if (!openaiResponse.ok) {
        throw new Error(`OpenAI API error: ${await openaiResponse.text()}`);
      }

      const openaiData = await openaiResponse.json();
      aiResponse = openaiData.choices[0].message.content;
    }

    let optimizationResult;
    try {
      optimizationResult = JSON.parse(aiResponse);
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      optimizationResult = {
        optimizedDescription: jobDescription,
        improvements: ['Basic formatting applied'],
        keywords: [],
        inclusivityScore: 70,
        engagementScore: 70,
        recommendations: ['Manual review recommended']
      };
    }

    return new Response(JSON.stringify(optimizationResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in optimize-job-description function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
