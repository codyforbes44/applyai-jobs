import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { 
      sessionId, 
      userMessage, 
      aiResponse, 
      messageType, 
      userContext,
      anonymousUserId 
    } = await req.json()

    // Get user from authorization header
    const authHeader = req.headers.get('authorization')
    let userId = null
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user } } = await supabase.auth.getUser(token)
      userId = user?.id || null
    }

    // Get client IP and user agent
    const forwardedFor = req.headers.get('x-forwarded-for')
    const realIp = req.headers.get('x-real-ip') 
    const ipAddress = forwardedFor?.split(',')[0] || realIp || null
    const userAgent = req.headers.get('user-agent')

    // Validate required fields
    if (!sessionId || !userMessage || !messageType) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: sessionId, userMessage, messageType' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Store the chat response
    const { data, error } = await supabase
      .from('partnership_chat_responses')
      .insert([
        {
          user_id: userId,
          anonymous_user_id: anonymousUserId,
          session_id: sessionId,
          user_message: userMessage,
          ai_response: aiResponse || null,
          message_type: messageType,
          user_context: userContext || {},
          ip_address: ipAddress,
          user_agent: userAgent,
        }
      ])
      .select()

    if (error) {
      console.error('Error storing partnership chat response:', error)
      return new Response(
        JSON.stringify({ error: 'Failed to store chat response' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Partnership chat response stored successfully:', data[0]?.id)

    return new Response(
      JSON.stringify({ 
        success: true, 
        id: data[0]?.id,
        message: 'Chat response stored successfully' 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in store-partnership-chat function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})