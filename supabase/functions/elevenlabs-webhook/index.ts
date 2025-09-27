import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ElevenLabsWebhookPayload {
  event_type: string;
  conversation_id?: string;
  agent_id?: string;
  timestamp?: string;
  transcript?: {
    text: string;
    role: 'user' | 'agent';
    timestamp: string;
  }[];
  call_duration?: number;
  call_status?: string;
  metadata?: Record<string, any>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { 
      status: 405, 
      headers: corsHeaders 
    });
  }

  try {
    console.log('Received ElevenLabs webhook request');
    
    // Parse the webhook payload
    const payload: ElevenLabsWebhookPayload = await req.json();
    console.log('Webhook payload:', JSON.stringify(payload, null, 2));

    // Optional webhook secret verification
    const webhookSecret = Deno.env.get('ELEVENLABS_WEBHOOK_SECRET');
    if (webhookSecret) {
      const signature = req.headers.get('x-elevenlabs-signature');
      if (!signature) {
        console.log('Missing signature header');
        return new Response('Unauthorized', { 
          status: 401, 
          headers: corsHeaders 
        });
      }
      
      // Verify signature (basic implementation)
      const bodyText = JSON.stringify(payload);
      const expectedSignature = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(webhookSecret + bodyText)
      );
      const expectedSig = Array.from(new Uint8Array(expectedSignature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
      
      if (signature !== expectedSig) {
        console.log('Invalid signature');
        return new Response('Unauthorized', { 
          status: 401, 
          headers: corsHeaders 
        });
      }
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Process different event types
    switch (payload.event_type) {
      case 'conversation.completed':
      case 'call.ended':
        console.log('Processing call completion webhook');
        
        if (payload.transcript && payload.transcript.length > 0) {
          // Store the transcript in the database
          const { error: insertError } = await supabase
            .from('voice_interactions')
            .insert({
              conversation_id: payload.conversation_id,
              agent_id: payload.agent_id,
              transcript: payload.transcript,
              call_duration: payload.call_duration,
              call_status: payload.call_status || 'completed',
              metadata: payload.metadata || {},
              created_at: new Date().toISOString(),
            });

          if (insertError) {
            console.error('Error storing transcript:', insertError);
            return new Response('Error storing transcript', { 
              status: 500, 
              headers: corsHeaders 
            });
          }

          console.log('Transcript stored successfully');
        }
        break;

      case 'conversation.started':
        console.log('Processing conversation start webhook');
        // Store conversation start event
        const { error: startError } = await supabase
          .from('voice_interactions')
          .insert({
            conversation_id: payload.conversation_id,
            agent_id: payload.agent_id,
            call_status: 'started',
            metadata: payload.metadata || {},
            created_at: new Date().toISOString(),
          });

        if (startError) {
          console.error('Error storing conversation start:', startError);
        }
        break;

      default:
        console.log(`Unhandled event type: ${payload.event_type}`);
    }

    // Send success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Webhook processed successfully',
        event_type: payload.event_type,
        conversation_id: payload.conversation_id 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});