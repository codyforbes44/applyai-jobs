import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Rate limiting check
    const clientIP = req.headers.get('x-real-ip') || 
                    req.headers.get('x-forwarded-for') || 
                    'unknown';
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check rate limit for lead submissions
    const { data: rateLimitOk, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      p_identifier: clientIP,
      p_attempt_type: 'employer_lead',
      p_max_attempts: 3,
      p_window_minutes: 60,
      p_block_minutes: 60
    });

    if (rateLimitError || !rateLimitOk) {
      return new Response(
        JSON.stringify({ error: 'Too many submissions. Please try again later.' }),
        { 
          status: 429, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Input validation and sanitization
    const requestData = await req.json();
    const { name, email, company, needs, consent, timestamp, userAgent } = requestData;

    if (!name || typeof name !== 'string' || name.length < 2 || name.length > 100) {
      return new Response(
        JSON.stringify({ error: 'Invalid name provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!company || typeof company !== 'string' || company.length < 2 || company.length > 100) {
      return new Response(
        JSON.stringify({ error: 'Invalid company name provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!needs || typeof needs !== 'string' || needs.length < 10 || needs.length > 2000) {
      return new Response(
        JSON.stringify({ error: 'Please provide more details about your hiring needs' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!consent || consent !== true) {
      return new Response(
        JSON.stringify({ error: 'Privacy policy consent is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Sanitize input data
    const sanitizedData = {
      name: name.slice(0, 100).replace(/[<>]/g, ''),
      email: email.slice(0, 254).toLowerCase(),
      company: company.slice(0, 100).replace(/[<>]/g, ''),
      needs: needs.slice(0, 2000).replace(/[<>]/g, ''),
      consent: true,
      ip_address: clientIP,
      user_agent: userAgent?.slice(0, 500) || 'unknown',
      submitted_at: new Date().toISOString()
    };

    // Store the lead
    const { data, error } = await supabase
      .from('employer_leads')
      .insert([sanitizedData])
      .select()
      .single();

    if (error) {
      console.error('Error storing lead:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to submit lead. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log the submission for security monitoring
    await supabase
      .from('security_events')
      .insert({
        event_type: 'employer_lead_submission',
        event_details: {
          lead_id: data.id,
          company: sanitizedData.company,
          ip_address: clientIP
        },
        ip_address: clientIP
      });

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Lead submitted successfully',
        id: data.id
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Submit employer lead error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error. Please try again.' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});