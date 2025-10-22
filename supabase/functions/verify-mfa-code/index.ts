import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationId, code, resend } = await req.json();

    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // If resend requested, call send-mfa-verification
    if (resend) {
      // Get application details
      const { data: application } = await supabase
        .from('applications')
        .select('email, phone')
        .eq('id', applicationId)
        .single();

      if (!application) {
        throw new Error('Application not found');
      }

      // Call send-mfa-verification function
      const resendResponse = await fetch(
        `${supabaseUrl}/functions/v1/send-mfa-verification`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
          },
          body: JSON.stringify({
            email: application.email,
            phone: application.phone,
            method: 'email', // Default to email
            applicationId,
          }),
        }
      );

      if (!resendResponse.ok) {
        throw new Error('Failed to resend verification code');
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Verification code resent',
          resent: true,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Verify code
    if (!code) {
      throw new Error('Verification code is required');
    }

    // Get latest verification for this application
    const { data: verifications, error: fetchError } = await supabase
      .from('application_mfa_verifications')
      .select('*')
      .eq('application_id', applicationId)
      .is('verified_at', null)
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchError || !verifications || verifications.length === 0) {
      throw new Error('No pending verification found');
    }

    const verification = verifications[0];

    // Check if expired
    if (new Date(verification.expires_at) < new Date()) {
      throw new Error('Verification code has expired. Please request a new one.');
    }

    // Check max attempts
    if (verification.attempts >= 5) {
      throw new Error('Maximum verification attempts exceeded. Please request a new code.');
    }

    // Hash the provided code
    const encoder = new TextEncoder();
    const data = encoder.encode(code);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const codeHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // Increment attempts
    await supabase
      .from('application_mfa_verifications')
      .update({ attempts: verification.attempts + 1 })
      .eq('id', verification.id);

    // Verify code
    if (codeHash !== verification.verification_code_hash) {
      const attemptsLeft = 5 - (verification.attempts + 1);
      throw new Error(`Invalid verification code. ${attemptsLeft} attempts remaining.`);
    }

    // Mark as verified
    await supabase
      .from('application_mfa_verifications')
      .update({ verified_at: new Date().toISOString() })
      .eq('id', verification.id);

    // Update application
    await supabase
      .from('applications')
      .update({
        mfa_verified: true,
        mfa_verified_at: new Date().toISOString(),
      })
      .eq('id', applicationId);

    console.log('✅ MFA verification successful for application:', applicationId);

    return new Response(
      JSON.stringify({
        success: true,
        verified: true,
        message: 'Verification successful',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in verify-mfa-code:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false,
        verified: false,
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
