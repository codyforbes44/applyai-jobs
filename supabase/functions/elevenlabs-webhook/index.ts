import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createSupabaseClient } from "../_shared/supabase-client.ts";
import { corsHeaders, handleCORS } from "../_shared/cors.ts";
import { createLogger } from "../_shared/logger.ts";

const logger = createLogger({ function: "elevenlabs-webhook" });

interface ElevenLabsWebhookEvent {
  type: string;
  conversation_id: string;
  agent_id?: string;
  metadata?: Record<string, unknown>;
  timestamp?: string;
  duration_seconds?: number;
  error?: {
    message: string;
    code?: string;
  };
  tool_call?: {
    name: string;
    arguments: Record<string, unknown>;
    call_id: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  const supabase = createSupabaseClient();

  try {
    // Validate webhook signature if available
    const signature = req.headers.get("x-elevenlabs-signature");
    const webhookSecret = Deno.env.get("ELEVENLABS_WEBHOOK_SECRET");
    
    if (webhookSecret && signature) {
      // TODO: Implement signature validation when ElevenLabs provides the spec
      logger.debug("Webhook signature received", { signature: signature.substring(0, 10) + "..." });
    }

    // Parse webhook payload
    const event: ElevenLabsWebhookEvent = await req.json();
    logger.info("Webhook event received", { type: event.type, conversation_id: event.conversation_id });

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
      case "conversation_initiation_metadata": {
        logger.info("Conversation initiated", { conversation_id: event.conversation_id });

        // Look up conversation in database to get job context
        const { data: conversation, error: fetchError } = await supabase
          .from("voice_conversations")
          .select("*, job_id")
          .eq("conversation_id", event.conversation_id)
          .single();

        if (fetchError || !conversation) {
          logger.warn("Conversation not found in database", { 
            conversation_id: event.conversation_id,
            error: fetchError?.message 
          });
          
          // Return empty context if no job associated
          return new Response(
            JSON.stringify({ 
              status: "ok",
              context: {
                message: "Welcome! How can I help you today?"
              }
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // If job_id exists, fetch job details
        let jobContext = null;
        if (conversation.job_id) {
          const { data: job, error: jobError } = await supabase
            .from("jobs")
            .select("id, title, company, description, requirements, location, job_type, salary_range")
            .eq("id", conversation.job_id)
            .single();

          if (!jobError && job) {
            jobContext = {
              job_title: job.title,
              company: job.company,
              description: job.description,
              requirements: job.requirements,
              location: job.location,
              job_type: job.job_type,
              salary_range: job.salary_range,
            };
            logger.info("Job context prepared", { job_id: job.id, title: job.title });
          }
        }

        // Update conversation with initiation event
        await supabase
          .from("voice_conversations")
          .update({
            metadata: {
              ...conversation.metadata,
              initiated_at: event.timestamp || new Date().toISOString(),
              webhook_ip: clientIp,
              event_logs: [
                ...(conversation.metadata?.event_logs || []),
                { type: event.type, timestamp: new Date().toISOString() }
              ]
            }
          })
          .eq("id", conversation.id);

        // Return job context to agent
        return new Response(
          JSON.stringify({
            status: "ok",
            context: jobContext || {
              message: "Welcome! Feel free to explore our job opportunities or ask me anything about your career search."
            }
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "conversation_ended": {
        logger.info("Conversation ended", { 
          conversation_id: event.conversation_id,
          duration: event.duration_seconds 
        });

        // Update conversation record
        const { error: updateError } = await supabase
          .from("voice_conversations")
          .update({
            ended_at: new Date().toISOString(),
            duration_seconds: event.duration_seconds,
            metadata: {
              ended_at: event.timestamp || new Date().toISOString(),
              duration: event.duration_seconds,
              final_metadata: event.metadata
            }
          })
          .eq("conversation_id", event.conversation_id);

        if (updateError) {
          logger.error("Failed to update conversation", { error: updateError.message });
        }

        return new Response(
          JSON.stringify({ status: "ok", message: "Conversation ended successfully" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "tool_call": {
        logger.info("Tool call received", { 
          conversation_id: event.conversation_id,
          tool_name: event.tool_call?.name 
        });

        // Log tool call in conversation metadata
        const { data: conversation } = await supabase
          .from("voice_conversations")
          .select("metadata")
          .eq("conversation_id", event.conversation_id)
          .single();

        if (conversation) {
          await supabase
            .from("voice_conversations")
            .update({
              metadata: {
                ...conversation.metadata,
                tool_calls: [
                  ...(conversation.metadata?.tool_calls || []),
                  {
                    name: event.tool_call?.name,
                    arguments: event.tool_call?.arguments,
                    call_id: event.tool_call?.call_id,
                    timestamp: new Date().toISOString()
                  }
                ]
              }
            })
            .eq("conversation_id", event.conversation_id);
        }

        return new Response(
          JSON.stringify({ status: "ok", message: "Tool call logged" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "error": {
        logger.error("ElevenLabs error event", { 
          conversation_id: event.conversation_id,
          error: event.error 
        });

        // Log error in conversation
        const { data: conversation } = await supabase
          .from("voice_conversations")
          .select("metadata")
          .eq("conversation_id", event.conversation_id)
          .single();

        if (conversation) {
          await supabase
            .from("voice_conversations")
            .update({
              metadata: {
                ...conversation.metadata,
                errors: [
                  ...(conversation.metadata?.errors || []),
                  {
                    message: event.error?.message,
                    code: event.error?.code,
                    timestamp: new Date().toISOString()
                  }
                ]
              }
            })
            .eq("conversation_id", event.conversation_id);
        }

        return new Response(
          JSON.stringify({ status: "ok", message: "Error logged" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default: {
        logger.warn("Unknown event type", { type: event.type });
        return new Response(
          JSON.stringify({ status: "ok", message: "Event received but not handled" }),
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
