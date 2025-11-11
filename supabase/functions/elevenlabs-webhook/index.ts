import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createSupabaseClient } from "../_shared/supabase-client.ts";
import { corsHeaders, handleCORS } from "../_shared/cors.ts";
import { createLogger } from "../_shared/logger.ts";

const logger = createLogger({ function: "elevenlabs-webhook" });

interface ElevenLabsWebhookEvent {
  type: 'voice_removal_notice' | 'transcription_completed';
  conversation_id: string;
  agent_id?: string;
  timestamp?: string;
  transcript?: Array<{
    role: 'user' | 'agent';
    text: string;
    timestamp: string;
  }>;
}

serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  const supabase = createSupabaseClient();

  try {
    // Parse request body once
    const body = await req.text();
    const event: ElevenLabsWebhookEvent = JSON.parse(body);
    
    // Validate webhook signature if available
    const signature = req.headers.get("x-elevenlabs-signature");
    const webhookSecret = Deno.env.get("ELEVENLABS_WEBHOOK_SECRET");
    
    if (webhookSecret && signature) {
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(webhookSecret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const signatureBuffer = await crypto.subtle.sign(
        "HMAC",
        key,
        encoder.encode(body)
      );
      const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      if (signature !== expectedSignature) {
        logger.warn("Invalid webhook signature", { 
          conversation_id: event.conversation_id || "unknown" 
        });
        return new Response(
          JSON.stringify({ error: "Invalid signature" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      logger.debug("Webhook signature validated");
    }

    logger.info("Webhook event received", { 
      type: event.type, 
      conversation_id: event.conversation_id,
      authenticated: !!(webhookSecret && signature)
    });

    // Rate limiting check
    const clientIp = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const { data: recentEvents, error: rateLimitError } = await supabase
      .from("voice_conversations")
      .select("id")
      .eq("metadata->>webhook_ip", clientIp)
      .gte("created_at", new Date(Date.now() - 60000).toISOString());

    if (rateLimitError) {
      logger.warn("Rate limit check failed", { error: rateLimitError.message });
    } else if (recentEvents && recentEvents.length > 50) {
      logger.warn("Rate limit exceeded", { ip: clientIp, count: recentEvents.length });
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded" }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Handle different event types
    switch (event.type) {
      case "voice_removal_notice": {
        logger.info("Voice removal notice received", { conversation_id: event.conversation_id });

        // Update conversation with voice removal timestamp
        const { error: updateError } = await supabase
          .from("voice_conversations")
          .update({
            metadata: {
              voice_removed_at: event.timestamp || new Date().toISOString()
            }
          })
          .eq("conversation_id", event.conversation_id);

        if (updateError) {
          logger.error("Failed to update voice removal", { error: updateError.message });
        }

        return new Response(
          JSON.stringify({ status: "ok", message: "Voice removal logged" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "transcription_completed": {
        logger.info("Transcription completed", { 
          conversation_id: event.conversation_id,
          transcript_length: event.transcript?.length || 0
        });

        // Get existing record to preserve user IDs
        const { data: existing } = await supabase
          .from("voice_conversations")
          .select("anonymous_user_id, user_id")
          .eq("conversation_id", event.conversation_id)
          .maybeSingle();

        // Store full transcript in database (upsert as safety fallback)
        const { error: updateError } = await supabase
          .from("voice_conversations")
          .upsert({
            conversation_id: event.conversation_id,
            agent_id: event.agent_id || null,
            user_id: existing?.user_id || null,
            anonymous_user_id: existing?.anonymous_user_id || null,
            ended_at: new Date().toISOString(),
            metadata: {
              transcript: event.transcript || [],
              transcription_completed_at: event.timestamp || new Date().toISOString()
            }
          }, {
            onConflict: 'conversation_id',
            ignoreDuplicates: false
          });

        if (updateError) {
          logger.error("Failed to store transcript", { error: updateError.message });
          return new Response(
            JSON.stringify({ error: "Failed to store transcript" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        logger.info("Transcript stored successfully", { 
          conversation_id: event.conversation_id 
        });

        return new Response(
          JSON.stringify({ status: "ok", message: "Transcript stored successfully" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default: {
        logger.warn("Unknown event type", { type: event.type });
        return new Response(
          JSON.stringify({ status: "ok", message: "Event type not handled" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
  } catch (error) {
    logger.error("Webhook processing failed", { 
      error: error instanceof Error ? error.message : "Unknown error" 
    });

    return new Response(
      JSON.stringify({ 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
