import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-real-ip, x-forwarded-for',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block'
}

serve(async (req) => {
  // Security: Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Security: Rate limiting check
    const clientIP = req.headers.get('x-real-ip') || 
                    req.headers.get('x-forwarded-for') || 
                    'unknown'
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Check rate limit for AI interview requests
    const { data: rateLimitOk, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      p_identifier: clientIP,
      p_attempt_type: 'ai_interview',
      p_max_attempts: 10,
      p_window_minutes: 60,
      p_block_minutes: 30
    })

    if (rateLimitError || !rateLimitOk) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
        { 
          status: 429, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Security: Input validation
    const requestData = await req.json()
    const { jobId, candidateData } = requestData

    if (!jobId || typeof jobId !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Invalid job ID provided' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Security: Sanitize candidate data
    const sanitizedCandidateData = {
      name: candidateData?.name?.toString().slice(0, 100) || '',
      email: candidateData?.email?.toString().slice(0, 254) || '',
      experience: candidateData?.experience?.toString().slice(0, 1000) || '',
      skills: Array.isArray(candidateData?.skills) 
        ? candidateData.skills.slice(0, 20).map((skill: any) => skill.toString().slice(0, 50))
        : []
    }

    // Verify job exists and is active
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('status', 'active')
      .single()

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: 'Job not found or inactive' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get AI settings with security checks
    const { data: aiSettings, error: settingsError } = await supabase
      .from('ai_settings')
      .select('*')
      .single()

    if (settingsError) {
      console.error('Failed to fetch AI settings:', settingsError)
      return new Response(
        JSON.stringify({ error: 'AI service temporarily unavailable' }),
        { 
          status: 503, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Security: Audit log the interview request
    await supabase
      .from('interview_audit_log')
      .insert({
        job_id: jobId,
        candidate_email: sanitizedCandidateData.email,
        ip_address: clientIP,
        user_agent: req.headers.get('user-agent')?.slice(0, 500) || 'unknown',
        request_type: 'ai_interview_start'
      })

    // Continue with existing AI interview logic...
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Interview session initialized',
        jobId,
        interviewDuration: aiSettings.interview_duration
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Secure AI Interview Error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})