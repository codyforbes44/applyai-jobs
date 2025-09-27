import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  const { headers } = req;
  const upgradeHeader = headers.get("upgrade") || "";

  if (upgradeHeader.toLowerCase() !== "websocket") {
    return new Response("Expected WebSocket connection", { status: 400 });
  }

  const { socket, response } = Deno.upgradeWebSocket(req);
  
  console.log("WebSocket connection established for profile chat");
  
  let openAISocket: WebSocket | null = null;
  let sessionCreated = false;
  
  // Allow model override via query param: ?model=MODEL_ID
  const urlObj = new URL(req.url);
  const model = urlObj.searchParams.get('model') || 'gpt-4o-realtime-preview-2024-12-17';

  const connectToOpenAI = () => {
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    
    if (!OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY not found');
      socket.send(JSON.stringify({ type: 'error', message: 'OpenAI API key not configured' }));
      return;
    }

    console.log("Connecting to OpenAI Realtime API...");
    
    openAISocket = new WebSocket(
      `wss://api.openai.com/v1/realtime?model=${model}`,
      {
        headers: {
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
          "OpenAI-Beta": "realtime=v1"
        }
      }
    );

    openAISocket.onopen = () => {
      console.log("Connected to OpenAI Realtime API");
      socket.send(JSON.stringify({ type: 'openai_connected' }));
    };

    openAISocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("OpenAI message:", data.type);

      // Normalize OpenAI errors for the client
      if (data.type === 'error') {
        const message = data?.error?.message || data?.message || 'Unknown OpenAI error';
        socket.send(JSON.stringify({ type: 'error', message, raw: data }));
        return;
      }
      
      // Handle session creation
      if (data.type === 'session.created' && !sessionCreated) {
        sessionCreated = true;
        console.log("Session created, sending update...");
        
        // Send session update with profile collection configuration
        const sessionUpdate = {
          type: "session.update",
          session: {
            modalities: ["text", "audio"],
            instructions: `You are a professional career counselor AI assistant helping users complete their job profile through voice conversation.

Your goal is to collect missing profile information in a natural, conversational way. When you have collected sufficient information, call the collectProfileData function.

AVAILABLE PROFILE FIELDS TO COLLECT:
- Personal: full_name, email, bio
- Experience: skills (array), experience_level (entry/mid/senior/principal), years_experience (number), education_level  
- Location: preferred_location, preferred_locations (array), willing_to_relocate (boolean), timezone
- Work: work_preference (remote/hybrid/onsite), work_authorization, visa_status, role_preferences (array), job_types (array)
- Compensation: salary_min (number), salary_max (number), open_to_sponsorship (boolean), travel_willingness_percent (0-100)
- Preferences: industries (array), languages (array), certifications (array), preferred_company_size
- Availability: availability_date (YYYY-MM-DD format)
- Links: linkedin_url, github_url, portfolio_url

INSTRUCTIONS:
1. Greet the user warmly and explain you'll help fill their job profile
2. Ask questions systematically to collect missing information
3. For arrays like skills, ask follow-up questions to get comprehensive lists
4. Confirm details when collecting important information like salary ranges
5. When you have collected sufficient new information, call the collectProfileData function
6. Keep the conversation natural and engaging - ask one question at a time
7. Be encouraging and positive throughout the interaction

Start by asking what aspect of their profile they'd like to update.`,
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
                name: "collectProfileData",
                description: "Collect and store profile data from the user conversation",
                parameters: {
                  type: "object",
                  properties: {
                    profileData: {
                      type: "object",
                      properties: {
                        full_name: { type: "string" },
                        email: { type: "string" },
                        bio: { type: "string" },
                        skills: { type: "array", items: { type: "string" } },
                        experience_level: { type: "string", enum: ["entry", "mid", "senior", "principal"] },
                        years_experience: { type: "number" },
                        preferred_location: { type: "string" },
                        preferred_locations: { type: "array", items: { type: "string" } },
                        willing_to_relocate: { type: "boolean" },
                        work_preference: { type: "string", enum: ["remote", "hybrid", "onsite"] },
                        work_authorization: { type: "string" },
                        visa_status: { type: "string" },
                        salary_min: { type: "number" },
                        salary_max: { type: "number" },
                        open_to_sponsorship: { type: "boolean" },
                        role_preferences: { type: "array", items: { type: "string" } },
                        job_types: { type: "array", items: { type: "string" } },
                        industries: { type: "array", items: { type: "string" } },
                        languages: { type: "array", items: { type: "string" } },
                        certifications: { type: "array", items: { type: "string" } },
                        education_level: { type: "string" },
                        availability_date: { type: "string" },
                        preferred_company_size: { type: "string" },
                        timezone: { type: "string" },
                        travel_willingness_percent: { type: "number" },
                        linkedin_url: { type: "string" },
                        github_url: { type: "string" },
                        portfolio_url: { type: "string" }
                      }
                    }
                  },
                  required: ["profileData"]
                }
              }
            ],
            tool_choice: "auto",
            temperature: 0.8,
            max_response_output_tokens: "inf"
          }
        };
        
        if (openAISocket) {
          openAISocket.send(JSON.stringify(sessionUpdate));
        }
      }
      
      // Handle function calls
      if (data.type === 'response.function_call_arguments.done') {
        console.log("Function call completed:", data.arguments);
        try {
          const args = JSON.parse(data.arguments);
          socket.send(JSON.stringify({ 
            type: 'profile_data_collected', 
            data: args.profileData 
          }));
          
          // Send function call result back to OpenAI
          const functionResult = {
            type: "conversation.item.create",
            item: {
              type: "function_call_output",
              call_id: data.call_id,
              output: "Profile data successfully collected and form has been updated."
            }
          };
          if (openAISocket) {
            openAISocket.send(JSON.stringify(functionResult));
            openAISocket.send(JSON.stringify({ type: "response.create" }));
          }
        } catch (error) {
          console.error("Error parsing function arguments:", error);
        }
      }
      
      // Forward all messages to client
      socket.send(JSON.stringify(data));
    };

    openAISocket.onerror = (error) => {
      console.error("OpenAI WebSocket error:", error);
      socket.send(JSON.stringify({ type: 'error', message: 'OpenAI connection error', error: error }));
    };

    openAISocket.onclose = (event) => {
      console.log("OpenAI WebSocket closed:", event.code, event.reason);
      socket.send(JSON.stringify({ type: 'openai_disconnected' }));
    };
  };

  socket.onopen = () => {
    console.log("Client WebSocket opened");
    connectToOpenAI();
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log("Client message:", data.type);
    
    // Forward client messages to OpenAI
    if (openAISocket && openAISocket.readyState === WebSocket.OPEN) {
      openAISocket.send(JSON.stringify(data));
    }
  };

  socket.onclose = () => {
    console.log("Client WebSocket closed");
    if (openAISocket) {
      openAISocket.close();
    }
  };

  socket.onerror = (error) => {
    console.error("Client WebSocket error:", error);
    if (openAISocket) {
      openAISocket.close();
    }
  };

  return response;
});