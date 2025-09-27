import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, upgrade, connection',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  
  // Handle WebSocket upgrade for realtime interview
  if (req.headers.get("upgrade") === "websocket") {
    const { socket, response } = Deno.upgradeWebSocket(req);
    
    let openaiWs: WebSocket | null = null;
    
    socket.onopen = async () => {
      console.log("Client WebSocket connection opened");
      
      try {
        // Connect to OpenAI Realtime API
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
        if (!openaiApiKey) {
          throw new Error('OpenAI API key not found');
        }

        // Connect to OpenAI Realtime API with exact endpoint
        openaiWs = new WebSocket(
          "wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01",
          {
            headers: {
              "Authorization": `Bearer ${openaiApiKey}`,
              "OpenAI-Beta": "realtime=v1",
            },
          }
        );

        openaiWs.onopen = () => {
          console.log("Connected to OpenAI Realtime API");
        };

        openaiWs.onmessage = (event) => {
          const data = JSON.parse(event.data);
          console.log("Received from OpenAI:", data.type);
          
          // Handle session.created event - send session.update
          if (data.type === 'session.created') {
            console.log("Session created, sending session update");
            const sessionUpdate = {
              type: "session.update",
              session: {
                modalities: ["text", "audio"],
                instructions: `You are conducting a live AI interview for a job position. Be professional, friendly, and engaging. Ask relevant questions about the candidate's experience, skills, and fit for the role. Keep responses concise and natural. The interview should last about 15-20 minutes total.

                Interview Structure:
                1. Welcome and brief introduction
                2. Ask about their background and experience
                3. Discuss relevant technical skills
                4. Ask behavioral questions
                5. Allow time for their questions
                6. Wrap up professionally

                Keep the conversation flowing naturally and be encouraging.`,
                voice: "alloy",
                input_audio_format: "pcm16",
                output_audio_format: "pcm16",
                input_audio_transcription: {
                  model: "whisper-1"
                },
                turn_detection: {
                  type: "server_vad",
                  threshold: 0.5,
                  prefix_padding_ms: 300,
                  silence_duration_ms: 1000
                },
                tools: [
                  {
                    type: "function",
                    name: "end_interview",
                    description: "Call this when the interview should be concluded",
                    parameters: {
                      type: "object",
                      properties: {
                        summary: { type: "string" },
                        rating: { type: "number" }
                      },
                      required: ["summary", "rating"]
                    }
                  }
                ],
                tool_choice: "auto",
                temperature: 0.8,
                max_response_output_tokens: "inf"
              }
            };
            
            openaiWs?.send(JSON.stringify(sessionUpdate));
          }

          // Forward all messages to client
          socket.send(JSON.stringify(data));
        };

        openaiWs.onerror = (error) => {
          console.error("OpenAI WebSocket error:", error);
          socket.send(JSON.stringify({
            type: "error",
            message: "OpenAI connection error"
          }));
        };

        openaiWs.onclose = () => {
          console.log("OpenAI WebSocket closed");
          socket.close();
        };

      } catch (error) {
        console.error("Error connecting to OpenAI:", error);
        socket.send(JSON.stringify({
          type: "error",
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        }));
      }
    };

    socket.onmessage = (event) => {
      // Forward client messages to OpenAI
      if (openaiWs && openaiWs.readyState === WebSocket.OPEN) {
        openaiWs.send(event.data);
      }
    };

    socket.onclose = () => {
      console.log("Client WebSocket connection closed");
      if (openaiWs) {
        openaiWs.close();
      }
    };

    socket.onerror = (error) => {
      console.error("Client WebSocket error:", error);
      if (openaiWs) {
        openaiWs.close();
      }
    };

    return response;
  }

  // Handle regular HTTP requests
  return new Response(
    JSON.stringify({ message: "WebSocket endpoint ready" }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  );
});