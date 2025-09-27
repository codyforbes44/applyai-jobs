import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      interviewSessionId,
      conversationId,
      agentId,
      interactionType,
      speaker,
      content,
      metadata = {},
      anonymousUserId  // Accept anonymous user ID
    } = await req.json();

    console.log('Recording voice interaction:', {
      interviewSessionId,
      conversationId,
      agentId,
      interactionType,
      speaker,
      contentLength: content?.length || 0
    });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Insert the voice interaction
    const { data, error } = await supabase
      .from('voice_agent_interactions')
      .insert({
        interview_session_id: interviewSessionId,
        conversation_id: conversationId,
        agent_id: agentId,
        interaction_type: interactionType,
        speaker: speaker,
        content: content,
        metadata: metadata,
        timestamp: new Date().toISOString(),
        anonymous_user_id: anonymousUserId  // Include anonymous user ID
      })
      .select()
      .single();

    if (error) {
      console.error('Error inserting voice interaction:', error);
      throw new Error(`Failed to record interaction: ${error.message}`);
    }

    console.log('Voice interaction recorded successfully:', data.id);

    return new Response(
      JSON.stringify({ success: true, id: data.id }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in record-voice-interaction function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});