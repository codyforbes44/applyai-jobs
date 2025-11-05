import { handleCORS } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { getClientIP, isValidEmail, sanitizeText } from '../_shared/utils.ts';
import { successResponse, errorResponse, validationErrorResponse } from '../_shared/responses.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(req);
    
    // Initialize Supabase client
    const supabase = createSupabaseClient();

    // Check rate limit for lead submissions
    const { data: rateLimitOk, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
      p_identifier: clientIP,
      p_attempt_type: 'employer_lead',
      p_max_attempts: 3,
      p_window_minutes: 60,
      p_block_minutes: 60
    });

    if (rateLimitError || !rateLimitOk) {
      console.log(`⚠️  Rate limit exceeded for ${clientIP}`);
      return errorResponse('Too many submissions. Please try again later.', 429);
    }

    // Input validation and sanitization
    const requestData = await req.json();
    const { name, email, company, needs, consent, timestamp, userAgent } = requestData;

    // Validation
    const errors: Record<string, string> = {};
    
    if (!name || typeof name !== 'string' || name.length < 2 || name.length > 100) {
      errors.name = 'Invalid name provided';
    }
    
    if (!email || !isValidEmail(email)) {
      errors.email = 'Invalid email provided';
    }
    
    if (!company || typeof company !== 'string' || company.length < 2 || company.length > 100) {
      errors.company = 'Invalid company name provided';
    }
    
    if (!needs || typeof needs !== 'string' || needs.length < 10 || needs.length > 2000) {
      errors.needs = 'Please provide more details about your hiring needs (10-2000 characters)';
    }
    
    if (!consent || consent !== true) {
      errors.consent = 'Privacy policy consent is required';
    }
    
    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(errors);
    }

    // Sanitize input data
    const sanitizedData = {
      name: sanitizeText(name, 100),
      email: email.slice(0, 254).toLowerCase().trim(),
      company: sanitizeText(company, 100),
      needs: sanitizeText(needs, 2000),
      consent: true,
      ip_address: clientIP,
      user_agent: userAgent ? sanitizeText(userAgent, 500) : 'unknown',
      submitted_at: new Date().toISOString()
    };

    // Store the lead
    const { data, error } = await supabase
      .from('employer_leads')
      .insert([sanitizedData])
      .select()
      .single();

    if (error) {
      console.error('❌ Error storing lead:', error);
      return errorResponse('Failed to submit lead. Please try again.');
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

    console.log('✅ Employer lead submitted:', { leadId: data.id, company: sanitizedData.company });

    return successResponse({
      message: 'Lead submitted successfully',
      id: data.id
    });

  } catch (error) {
    console.error('❌ Error in submit-employer-lead:', error);
    return errorResponse(error);
  }
});