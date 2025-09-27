import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Generate browser fingerprint based on available data
const generateFingerprint = (userAgent: string, ip: string): string => {
  const data = `${userAgent}:${ip}:${Date.now()}`;
  return btoa(data).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sessionId, interactionData, getProfile, updateProfile, getInteractions } = await req.json();

    const userAgent = req.headers.get('user-agent') || 'unknown';
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                     req.headers.get('x-real-ip') || 
                     '127.0.0.1';

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let anonymousUser;
    
    // Try to find existing anonymous user by session ID
    if (sessionId) {
      const { data: existingUser } = await supabase
        .from('anonymous_users')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();
      
      if (existingUser) {
        anonymousUser = existingUser;
        
        // Update last activity
        await supabase
          .from('anonymous_users')
          .update({ last_activity: new Date().toISOString() })
          .eq('id', existingUser.id);
      }
    }

    // Create new anonymous user if not found
    if (!anonymousUser) {
      const fingerprint = generateFingerprint(userAgent, clientIP);
      
      const { data: newUser, error: createError } = await supabase
        .from('anonymous_users')
        .insert({
          session_id: sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          browser_fingerprint: fingerprint,
          ip_address: clientIP,
          user_agent: userAgent
        })
        .select()
        .single();

      if (createError) {
        throw new Error(`Failed to create anonymous user: ${createError.message}`);
      }

      anonymousUser = newUser;

      // Create anonymous profile
      await supabase
        .from('anonymous_profiles')
        .insert({
          anonymous_user_id: anonymousUser.id
        });
    }

    // Record interaction if provided
    if (interactionData) {
      await supabase
        .from('user_interactions')
        .insert({
          anonymous_user_id: anonymousUser.id,
          interaction_type: interactionData.type,
          interaction_data: interactionData.data || {},
          page_url: interactionData.pageUrl,
          ip_address: clientIP,
          user_agent: userAgent
        });

      // Update interaction count in profile
      await supabase
        .from('anonymous_profiles')
        .update({ 
          interaction_count: (anonymousUser.interaction_count || 0) + 1 
        })
        .eq('anonymous_user_id', anonymousUser.id);
    }

    // Handle profile operations
    let responseData: any = {
      success: true,
      anonymousUserId: anonymousUser.id,
      sessionId: anonymousUser.session_id
    };

    if (getProfile) {
      const { data: profile } = await supabase
        .from('anonymous_profiles')
        .select('*')
        .eq('anonymous_user_id', anonymousUser.id)
        .maybeSingle();
      responseData.profile = profile;
    }

    if (updateProfile) {
      await supabase
        .from('anonymous_profiles')
        .update(updateProfile)
        .eq('anonymous_user_id', anonymousUser.id);
    }

    if (getInteractions) {
      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('interaction_data')
        .eq('anonymous_user_id', anonymousUser.id)
        .in('interaction_type', ['job_search', 'job_view'])
        .order('created_at', { ascending: false })
        .limit(20);
      responseData.interactions = interactions;
    }

    return new Response(JSON.stringify(responseData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in manage-anonymous-user:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});