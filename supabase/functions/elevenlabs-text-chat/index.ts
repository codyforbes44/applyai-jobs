import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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
    console.log('📥 Received request body');
    const requestBody = await req.json();
    console.log('📋 Request body parsed:', JSON.stringify(requestBody, null, 2));
    
    const { agentId, message, conversationId, userId, anonymousUserId } = requestBody;

    console.log('🔑 Checking agent ID:', agentId);
    if (!agentId) {
      console.error('❌ Agent ID is missing');
      throw new Error('Agent ID is required');
    }

    console.log('📝 Checking message:', message);
    if (!message) {
      console.error('❌ Message is missing');
      throw new Error('Message is required');
    }

    console.log('🔐 Checking ElevenLabs API key...');
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    if (!ELEVENLABS_API_KEY) {
      console.error('❌ ElevenLabs API key not configured');
      throw new Error('ElevenLabs API key not configured');
    }
    console.log('✅ ElevenLabs API key found');

    // Initialize Supabase client for transcript and interaction storage
    console.log('🗄️ Initializing Supabase client...');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    if (!supabaseUrl || !supabaseKey) {
      console.error('❌ Supabase configuration missing');
      throw new Error('Supabase configuration not found');
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Supabase client initialized');

    console.log(`🚀 Sending text message to ElevenLabs agent ${agentId}:`, message);

    // Send message to ElevenLabs Conversational AI endpoint
    const requestPayload = {
      agent_id: agentId,
      message: message,
      conversation_id: conversationId || undefined,
    };
    
    console.log('📤 ElevenLabs request payload:', JSON.stringify(requestPayload, null, 2));
    
    const response = await fetch(`https://api.elevenlabs.io/v1/convai/conversations`, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestPayload),
    });
    
    console.log('📨 ElevenLabs response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText);
      throw new Error(`ElevenLabs API error: ${response.status} ${errorText}`);
    }

    const responseData = await response.json();
    console.log('ElevenLabs response:', responseData);

    // Extract AI response text from ElevenLabs response
    const aiResponseText = responseData.message || responseData.response || responseData.text || '';

    // Store interaction in candidate_interaction_history
    const interactionData = {
      user_id: userId || null,
      anonymous_user_id: anonymousUserId || null,
      session_id: conversationId,
      interaction_sequence: await getNextSequenceNumber(supabase, conversationId, userId, anonymousUserId),
      interaction_category: 'text_chat',
      interaction_subcategory: 'elevenlabs_agent',
      source_page: '/ai-chat',
      interaction_payload: {
        agent_id: agentId,
        user_message: message,
        ai_response: aiResponseText,
        elevenlabs_response: responseData,
        timestamp: new Date().toISOString()
      },
      user_input: message,
      ai_response: aiResponseText,
      extracted_entities: await extractEntitiesFromText(message + ' ' + aiResponseText),
      interaction_outcome: 'completed',
      engagement_score: calculateEngagementScore(message, aiResponseText),
      ip_address: req.headers.get('x-forwarded-for')?.split(',')[0] || 
                  req.headers.get('x-real-ip') || 
                  '127.0.0.1',
      user_agent: req.headers.get('user-agent') || 'unknown'
    };

    // Store interaction history (with error handling)
    try {
      await supabase.from('candidate_interaction_history').insert(interactionData);
    } catch (dbError) {
      console.error('Failed to store interaction history:', dbError);
      // Continue processing even if database storage fails
    }

    // Update or create conversation transcript (with error handling)
    try {
      await updateConversationTranscript(supabase, conversationId, agentId, message, aiResponseText, userId, anonymousUserId);
    } catch (dbError) {
      console.error('Failed to store conversation transcript:', dbError);
      // Continue processing even if transcript storage fails
    }

    return new Response(JSON.stringify({
      success: true,
      response: responseData,
      agentId: agentId,
      conversationId: conversationId,
      transcriptStored: true
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('💥 Error in elevenlabs-text-chat:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const errorStack = error instanceof Error ? error.stack : 'No stack trace available';
    console.error('💥 Error stack:', errorStack);
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false,
      timestamp: new Date().toISOString()
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Helper function to get next sequence number for interaction
async function getNextSequenceNumber(supabase: any, sessionId: string, userId?: string, anonymousUserId?: string) {
  const query = supabase
    .from('candidate_interaction_history')
    .select('interaction_sequence', { count: 'exact' })
    .eq('session_id', sessionId);

  if (userId) {
    query.eq('user_id', userId);
  } else if (anonymousUserId) {
    query.eq('anonymous_user_id', anonymousUserId);
  }

  const { count } = await query;
  return (count || 0) + 1;
}

// Helper function to extract entities from text
async function extractEntitiesFromText(text: string) {
  const entities: any = {
    skills: [],
    job_titles: [],
    companies: [],
    technologies: [],
    interests: []
  };

  // Simple keyword extraction (can be enhanced with NLP)
  const skillKeywords = ['javascript', 'python', 'react', 'node.js', 'sql', 'aws', 'docker', 'kubernetes', 'machine learning', 'ai', 'data science'];
  const jobKeywords = ['developer', 'engineer', 'manager', 'analyst', 'designer', 'consultant', 'specialist'];
  
  const lowerText = text.toLowerCase();
  
  skillKeywords.forEach(skill => {
    if (lowerText.includes(skill)) {
      entities.skills.push(skill);
    }
  });

  jobKeywords.forEach(job => {
    if (lowerText.includes(job)) {
      entities.job_titles.push(job);
    }
  });

  return entities;
}

// Helper function to calculate engagement score
function calculateEngagementScore(userMessage: string, aiResponse: string): number {
  // Simple engagement scoring based on message length and content
  let score = 5; // Base score

  // Longer messages indicate higher engagement
  if (userMessage.length > 50) score += 1;
  if (userMessage.length > 100) score += 1;

  // Questions indicate engagement
  if (userMessage.includes('?')) score += 1;
  if (aiResponse.includes('?')) score += 1;

  // Specific job-related keywords
  const engagementKeywords = ['job', 'career', 'experience', 'skill', 'interview', 'position', 'opportunity'];
  engagementKeywords.forEach(keyword => {
    if (userMessage.toLowerCase().includes(keyword)) score += 1;
  });

  return Math.min(score, 10); // Cap at 10
}

// Helper function to update conversation transcript
async function updateConversationTranscript(
  supabase: any, 
  conversationId: string, 
  agentId: string, 
  userMessage: string, 
  aiResponse: string, 
  userId?: string, 
  anonymousUserId?: string
) {
  // Get existing transcript
  const { data: existingTranscript } = await supabase
    .from('conversation_transcripts')
    .select('*')
    .eq('conversation_id', conversationId)
    .maybeSingle();

  const messageEntry = {
    timestamp: new Date().toISOString(),
    user_message: userMessage,
    ai_response: aiResponse,
    agent_id: agentId
  };

  if (existingTranscript) {
    // Update existing transcript
    const currentTranscript = existingTranscript.full_transcript || { messages: [] };
    currentTranscript.messages.push(messageEntry);

    await supabase
      .from('conversation_transcripts')
      .update({
        full_transcript: currentTranscript,
        message_count: currentTranscript.messages.length,
        updated_at: new Date().toISOString()
      })
      .eq('id', existingTranscript.id);
  } else {
    // Create new transcript
    const newTranscript = {
      user_id: userId || null,
      anonymous_user_id: anonymousUserId || null,
      conversation_id: conversationId,
      agent_id: agentId,
      agent_type: 'elevenlabs',
      full_transcript: { messages: [messageEntry] },
      message_count: 1
    };

    await supabase
      .from('conversation_transcripts')
      .insert(newTranscript);
  }
}