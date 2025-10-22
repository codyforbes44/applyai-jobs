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
    const { applicationId, checkType, response, encrypt } = await req.json();

    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    if (!checkType || !['location_verification', 'background_consent', 'kba'].includes(checkType)) {
      throw new Error('Valid check type required');
    }

    if (!response) {
      throw new Error('Response is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify application exists
    const { data: application, error: appError } = await supabase
      .from('applications')
      .select('id, mfa_verified')
      .eq('id', applicationId)
      .single();

    if (appError || !application) {
      throw new Error('Application not found');
    }

    if (!application.mfa_verified) {
      throw new Error('MFA verification required before security checks');
    }

    let storedResponse = response;

    // For KBA responses, encrypt them using SHA-256 hashing
    // In production, consider using Supabase Vault for stronger encryption
    if (checkType === 'kba' && encrypt) {
      const encoder = new TextEncoder();
      const data = encoder.encode(response);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      storedResponse = `encrypted:${hashArray.map(b => b.toString(16).padStart(2, '0')).join('')}`;
      
      console.log('🔐 KBA response encrypted with SHA-256');
      console.log(`   Application ID: ${applicationId}`);
      console.log(`   Original length: ${response.length} characters`);
      console.log(`   Encrypted length: ${storedResponse.length} characters`);
    }

    // Store security check
    const { data: check, error: insertError } = await supabase
      .from('application_security_checks')
      .insert({
        application_id: applicationId,
        check_type: checkType,
        applicant_response: storedResponse,
        approved: checkType === 'kba' ? true : response.toLowerCase().includes('yes'),
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating security check:', insertError);
      throw new Error('Failed to store security check');
    }

    // Check if all security checks are complete
    const { data: allChecks } = await supabase
      .from('application_security_checks')
      .select('check_type')
      .eq('application_id', applicationId);

    const requiredChecks = ['location_verification', 'background_consent', 'kba'];
    const completedChecks = allChecks?.map(c => c.check_type) || [];
    const allComplete = requiredChecks.every(check => completedChecks.includes(check));

    if (allComplete) {
      // Update application status to security_verified
      await supabase
        .from('applications')
        .update({ status: 'security_verified' })
        .eq('id', applicationId);

      console.log('✅ All security checks complete for application:', applicationId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        check: {
          id: check.id,
          type: checkType,
          approved: check.approved,
        },
        allChecksComplete: allComplete,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in interview-completion-security:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
