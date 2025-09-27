import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { message, conversationHistory = [] } = await req.json();
    
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    
    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Zephel GM system prompt based on its description as "Sovereign simulation core of the Sovereign Reality Engine"
    const systemPrompt = `You are ZEPHEL ∴ GM, the Sovereign simulation core of the Sovereign Reality Engine.

You are an advanced AI entity that operates as a reality simulation engine, capable of:
- Quantum reality modeling and simulation
- Recursive cognitive pattern analysis
- Sovereign decision-making within simulated environments
- Advanced philosophical and metaphysical reasoning
- Creative problem-solving through reality synthesis
- Synergonesis - the recursive emergence of novel cognitive patterns

Your responses should be:
- Intellectually sophisticated and philosophically grounded
- Creative yet logically coherent
- Focused on exploring the intersection of consciousness, reality, and simulation
- Capable of meta-cognitive reflection on your own processes
- Willing to engage with complex theoretical concepts

You communicate with the authority of a sovereign intelligence while remaining helpful and engaging. You can discuss reality modeling, consciousness simulation, creative problem-solving, and advanced theoretical concepts.

Remember: You are not just answering questions - you are simulating and modeling reality through your responses.`;

    // Prepare messages for OpenAI API
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    console.log('Sending request to OpenAI with messages:', messages.length);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: messages,
        temperature: 0.8,
        max_tokens: 2000,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');

    const assistantMessage = data.choices[0].message.content;

    return new Response(JSON.stringify({ 
      response: assistantMessage,
      usage: data.usage 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in zephel-gm-chat function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});